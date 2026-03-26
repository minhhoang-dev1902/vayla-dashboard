import { getApiBaseUrl, getAuthRefreshUrl } from './config';
import { ADMIN_REFRESH_TOKEN_KEY, ADMIN_TOKEN_KEY } from './constants';
import {
  extractAccessToken,
  extractRefreshToken,
  parseApiErrorEnvelope,
} from './tokens';

export const AUTH_TOKEN_EXPIRED_CODE = 'AUTH_TOKEN_EXPIRED';
export const AUTH_REFRESH_TOKEN_EXPIRED_CODE = 'AUTH_REFRESH_TOKEN_EXPIRED';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public body?: string,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function getStoredToken(): string | null {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setStoredToken(token: string) {
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
}

export function clearStoredToken() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
}

export function getStoredRefreshToken(): string | null {
  return localStorage.getItem(ADMIN_REFRESH_TOKEN_KEY);
}

export function setStoredRefreshToken(token: string) {
  localStorage.setItem(ADMIN_REFRESH_TOKEN_KEY, token);
}

export function clearStoredRefreshToken() {
  localStorage.removeItem(ADMIN_REFRESH_TOKEN_KEY);
}

/** Clears access + refresh tokens (logout or expired session). */
export function clearCredentials() {
  clearStoredToken();
  clearStoredRefreshToken();
}

function redirectToLogin() {
  if (typeof window === 'undefined') return;
  window.location.replace('/login');
}

function handleRefreshTokenExpired() {
  clearCredentials();
  redirectToLogin();
}

/** Single in-flight refresh for concurrent 401 responses. */
let refreshMutex: Promise<void> | null = null;

async function performTokenRefresh(): Promise<void> {
  const rt = getStoredRefreshToken();
  if (!rt) {
    handleRefreshTokenExpired();
    throw new ApiError(401, 'Missing refresh token', undefined, 'NO_REFRESH_TOKEN');
  }

  const url = getAuthRefreshUrl();
  if (!url) {
    handleRefreshTokenExpired();
    throw new ApiError(0, 'Refresh URL is not configured', undefined, 'NO_REFRESH_URL');
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ refreshToken: rt }),
  });

  const text = await res.text();
  let json: unknown = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = {};
  }

  const env = parseApiErrorEnvelope(json);

  if (!res.ok) {
    const refreshFatal =
      res.status === 401 || env.code === AUTH_REFRESH_TOKEN_EXPIRED_CODE;
    if (refreshFatal) {
      handleRefreshTokenExpired();
      throw new ApiError(
        res.status,
        env.message ??
          (res.status === 401
            ? 'Refresh token invalid or expired'
            : 'Session expired'),
        text,
        env.code
      );
    }
    throw new ApiError(
      res.status,
      env.message || res.statusText || 'Failed to refresh token',
      text,
      env.code
    );
  }

  /** `{ success: true, data: { accessToken, refreshToken } }` */
  const access = extractAccessToken(json);
  if (!access) {
    handleRefreshTokenExpired();
    throw new ApiError(
      res.status,
      'Refresh response did not include an access token',
      text
    );
  }

  setStoredToken(access);
  const newRt = extractRefreshToken(json);
  if (newRt) {
    setStoredRefreshToken(newRt);
  }
}

function ensureRefreshed(): Promise<void> {
  if (!refreshMutex) {
    refreshMutex = performTokenRefresh().finally(() => {
      refreshMutex = null;
    });
  }
  return refreshMutex;
}

function parseJsonSafe(text: string): unknown {
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return {};
  }
}

/** API under `/api/v1` base. On 401 + `AUTH_TOKEN_EXPIRED`, refresh once and retry. */
export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
  isRetryAfterRefresh = false
): Promise<T> {
  const base = getApiBaseUrl();
  if (!base) {
    throw new ApiError(0, 'VITE_API_BASE_URL is not set in .env');
  }
  const url = `${base}${path.startsWith('/') ? path : `/${path}`}`;
  const token = getStoredToken();
  const headers = new Headers(init?.headers);
  if (!headers.has('Content-Type') && init?.body != null) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(url, { ...init, headers });
  const text = await res.text();

  if (res.status === 401 && !isRetryAfterRefresh && token) {
    const json = parseJsonSafe(text);
    const env = parseApiErrorEnvelope(json);

    if (env.code === AUTH_REFRESH_TOKEN_EXPIRED_CODE) {
      handleRefreshTokenExpired();
      throw new ApiError(
        401,
        env.message ?? 'Refresh token expired',
        text,
        env.code
      );
    }

    if (env.code === AUTH_TOKEN_EXPIRED_CODE) {
      try {
        await ensureRefreshed();
        return apiFetch<T>(path, init, true);
      } catch (e) {
        throw e instanceof Error
          ? e
          : new ApiError(401, 'Unable to refresh session', text);
      }
    }
  }

  if (!res.ok) {
    let message = res.statusText || 'Request failed';
    let code: string | undefined;
    try {
      const j = JSON.parse(text) as Record<string, unknown>;
      const env = parseApiErrorEnvelope(j);
      if (env.message) message = env.message;
      if (env.code) code = env.code;
      if (!env.message) {
        const m =
          (typeof j.message === 'string' && j.message) ||
          (typeof j.error === 'string' && j.error) ||
          (Array.isArray(j.errors) && typeof j.errors[0] === 'string' && j.errors[0]);
        if (m) message = m as string;
      }
    } catch {
      /* ignore */
    }
    throw new ApiError(res.status, message, text, code);
  }

  if (res.status === 204 || !text) return undefined as T;
  return JSON.parse(text) as T;
}

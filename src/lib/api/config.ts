/** Base URL including `/api/v1`, e.g. `http://localhost:3000/api/v1` */
export function getApiBaseUrl(): string | null {
  const u = import.meta.env.VITE_API_BASE_URL;
  if (typeof u !== 'string' || !u.trim()) return null;
  return u.replace(/\/$/, '');
}

export function getAuthLoginUrl(): string | null {
  const base = getApiBaseUrl();
  if (!base) return null;
  const override = import.meta.env.VITE_AUTH_LOGIN_URL?.trim();
  if (override) return override.replace(/\/$/, '');
  return `${base}/auth/login`;
}

export function getAuthRefreshUrl(): string | null {
  const base = getApiBaseUrl();
  if (!base) return null;
  const override = import.meta.env.VITE_AUTH_REFRESH_URL?.trim();
  if (override) return override.replace(/\/$/, '');
  return `${base}/auth/refresh-token`;
}

import { getAuthLoginUrl } from './config';
import { setStoredRefreshToken, setStoredToken } from './client';
import { extractAccessToken, extractRefreshToken } from './tokens';

export async function loginWithPassword(email: string, password: string) {
  const loginUrl = getAuthLoginUrl();
  if (!loginUrl) {
    throw new Error('VITE_API_BASE_URL is not configured');
  }
  const res = await fetch(loginUrl, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });
  let data: unknown = {};
  try {
    data = await res.json();
  } catch {
    /* empty */
  }
  if (!res.ok) {
    const msg =
      data &&
      typeof data === 'object' &&
      typeof (data as Record<string, unknown>).message === 'string'
        ? String((data as Record<string, unknown>).message)
        : `Sign-in failed (${res.status})`;
    throw new Error(msg);
  }
  const access = extractAccessToken(data);
  if (!access) {
    throw new Error(
      'No access token in API response. Check the response or login endpoint (VITE_AUTH_LOGIN_URL).'
    );
  }
  setStoredToken(access);
  const refresh = extractRefreshToken(data);
  if (refresh) setStoredRefreshToken(refresh);
}

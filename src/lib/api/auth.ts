import { getAuthLoginUrl } from './config';
import { setStoredRefreshToken, setStoredToken } from './client';
import { extractAccessToken, extractRefreshToken } from './tokens';

export async function loginWithPassword(email: string, password: string) {
  const loginUrl = getAuthLoginUrl();
  if (!loginUrl) {
    throw new Error('Chưa cấu hình VITE_API_BASE_URL');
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
        : `Đăng nhập thất bại (${res.status})`;
    throw new Error(msg);
  }
  const access = extractAccessToken(data);
  if (!access) {
    throw new Error(
      'API không trả về access token. Kiểm tra response hoặc cấu hình endpoint đăng nhập (VITE_AUTH_LOGIN_URL).'
    );
  }
  setStoredToken(access);
  const refresh = extractRefreshToken(data);
  if (refresh) setStoredRefreshToken(refresh);
}

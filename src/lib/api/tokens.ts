/** Parse access / refresh tokens from login or refresh JSON responses. */

export function extractAccessToken(json: unknown): string | null {
  if (!json || typeof json !== 'object') return null;
  const o = json as Record<string, unknown>;
  const direct =
    (typeof o.access_token === 'string' && o.access_token) ||
    (typeof o.accessToken === 'string' && o.accessToken) ||
    (typeof o.token === 'string' && o.token) ||
    (typeof o.jwt === 'string' && o.jwt);
  if (direct) return direct;
  const data = o.data;
  if (data && typeof data === 'object') {
    const d = data as Record<string, unknown>;
    return (
      (typeof d.access_token === 'string' && d.access_token) ||
      (typeof d.accessToken === 'string' && d.accessToken) ||
      (typeof d.token === 'string' && d.token) ||
      null
    );
  }
  return null;
}

export function extractRefreshToken(json: unknown): string | null {
  if (!json || typeof json !== 'object') return null;
  const o = json as Record<string, unknown>;
  const direct =
    (typeof o.refresh_token === 'string' && o.refresh_token) ||
    (typeof o.refreshToken === 'string' && o.refreshToken);
  if (direct) return direct;
  const data = o.data;
  if (data && typeof data === 'object') {
    const d = data as Record<string, unknown>;
    return (
      (typeof d.refresh_token === 'string' && d.refresh_token) ||
      (typeof d.refreshToken === 'string' && d.refreshToken) ||
      null
    );
  }
  return null;
}

/** Shape: `{ success: false, error: { code, message } }` */
export function parseApiErrorEnvelope(json: unknown): {
  code?: string;
  message?: string;
} {
  if (!json || typeof json !== 'object') return {};
  const o = json as Record<string, unknown>;
  const err = o.error;
  if (err && typeof err === 'object') {
    const e = err as Record<string, unknown>;
    return {
      code: typeof e.code === 'string' ? e.code : undefined,
      message: typeof e.message === 'string' ? e.message : undefined,
    };
  }
  return {};
}

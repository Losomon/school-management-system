const BASE = import.meta.env.VITE_API_URL ?? '/api/v1';

let accessToken: string | null = null;
export const setAccessToken = (t: string | null) => {
  accessToken = t;
};

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public requestId?: string,
  ) {
    super(message);
  }
}

async function raw(path: string, init: RequestInit = {}) {
  return fetch(`${BASE}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'hsms',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...init.headers,
    },
  });
}

/** Try to get a new access token using the httpOnly refresh cookie. */
export async function refreshSession(): Promise<boolean> {
  const res = await raw('/auth/refresh', { method: 'POST' });
  if (!res.ok) {
    accessToken = null;
    return false;
  }
  const body = await res.json();
  accessToken = body.data.access_token;
  return true;
}

async function call(path: string, init: RequestInit = {}) {
  let res = await raw(path, init);
  if (res.status === 401 && !path.startsWith('/auth/') && (await refreshSession())) {
    res = await raw(path, init);
  }
  if (res.status === 204) return { data: undefined, meta: undefined };
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = body?.error;
    const detail =
      Array.isArray(e?.details) && e.details[0]?.issue ? `: ${e.details[0].issue}` : '';
    throw new ApiError(
      res.status,
      e?.code ?? 'ERROR',
      `${e?.message ?? 'Request failed'}${e?.code === 'VALIDATION_ERROR' ? detail : ''}`,
      e?.request_id,
    );
  }
  return body as { data: unknown; meta: unknown };
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  return (await call(path, init)).data as T;
}

export interface PageMeta {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
}
export async function apiPage<T, M = PageMeta>(path: string): Promise<{ data: T[]; meta: M }> {
  return (await call(path)) as { data: T[]; meta: M };
}

export const jsonBody = (v: unknown): RequestInit => ({ method: 'POST', body: JSON.stringify(v) });
export const send = (method: 'POST' | 'PUT' | 'PATCH' | 'DELETE', v?: unknown): RequestInit => ({
  method,
  body: v === undefined ? undefined : JSON.stringify(v),
});

/** POST helper for public (unauthenticated) endpoints such as forgot/reset password. */
export const publicPost = <T>(path: string, body: unknown): Promise<T> =>
  api<T>(path, jsonBody(body));

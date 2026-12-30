const API_BASE = '/api/v1';

let csrfToken: string | null = null;

export function setCsrfToken(token: string | null) {
  csrfToken = token;
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData) && init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const method = (init.method ?? 'GET').toUpperCase();
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method) && csrfToken) {
    headers.set('x-csrf-token', csrfToken);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export interface ApiUser {
  id: string;
  name: string;
  email: string;
}

export async function registerAccount(payload: { name: string; email: string; password: string }) {
  const res = await apiRequest<{ user: ApiUser; csrfToken: string }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setCsrfToken(res.csrfToken);
  return res;
}

export async function loginAccount(payload: { email: string; password: string }) {
  const res = await apiRequest<{ user: ApiUser; csrfToken: string }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setCsrfToken(res.csrfToken);
  return res;
}

export async function checkBackendHealth(): Promise<{ status: string; mockMode: boolean } | null> {
  try {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) return null;
    return (await res.json()) as { status: string; mockMode: boolean };
  } catch {
    return null;
  }
}

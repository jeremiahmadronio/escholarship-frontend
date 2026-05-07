import { API_BASE_URL, STORAGE_KEYS } from '../constants';
import type { ApiResponse, ErrorResponse } from '../../types';

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  const headers = new Headers(options.headers);

  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('Unable to connect to the server. Make sure the backend is running.');
  }

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    const err = body as ErrorResponse | null;
    if (err?.fieldErrors) {
      const firstError = Object.values(err.fieldErrors)[0];
      if (firstError) throw new Error(firstError);
    }
    throw new Error(err?.message || `Request failed (${response.status})`);
  }

  return body as ApiResponse<T>;
}

export const apiClient = {
  get: <T>(endpoint: string) => request<T>(endpoint, { method: 'GET' }),

  post: <T>(endpoint: string, payload?: unknown) =>
    request<T>(endpoint, {
      method: 'POST',
      body: payload !== undefined ? JSON.stringify(payload) : undefined,
    }),

  put: <T>(endpoint: string, payload?: unknown) =>
    request<T>(endpoint, {
      method: 'PUT',
      body: payload !== undefined ? JSON.stringify(payload) : undefined,
    }),

  delete: <T>(endpoint: string) => request<T>(endpoint, { method: 'DELETE' }),
};

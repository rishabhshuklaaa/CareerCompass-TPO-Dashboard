const BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api';

export async function api(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, { credentials: 'include', ...options, headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) { const error = new Error(data?.error?.message || 'The request could not be completed.'); error.code = data?.error?.code; error.status = response.status; throw error; }
  return data;
}
export const json = value => ({ method: 'POST', body: JSON.stringify(value) });
export const putJson = value => ({ method: 'PUT', body: JSON.stringify(value) });

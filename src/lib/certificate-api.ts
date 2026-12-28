const configuredBase = import.meta.env.PUBLIC_CERTIFICATES_API_URL?.replace(/\/$/, '');
const adminBase = configuredBase || (import.meta.env.DEV ? 'http://localhost:8787' : '');
export const lookupBase = configuredBase || 'https://peregrine-certificates.peregrine-creative-group.workers.dev';

export function lookupBatch(batch: string, signal: AbortSignal) {
  return requestJson(`${lookupBase}/lookup?batch=${encodeURIComponent(batch)}`, { signal });
}

export async function certificateRequest(path: string, options: RequestInit = {}, token?: string) {
  if (!adminBase) throw new Error('The certificate service is not connected yet. Please contact Peregrine.');
  const headers = new Headers(options.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return requestJson(`${adminBase}${path}`, { ...options, headers });
}

async function requestJson(url: string, options: RequestInit) {
  let response: Response;
  try { response = await fetch(url, options); }
  catch { throw new Error('Unable to connect. Check your connection and try again.'); }
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.error || 'Request failed. Please try again.');
    Object.assign(error, { status: response.status });
    throw error;
  }
  return data;
}

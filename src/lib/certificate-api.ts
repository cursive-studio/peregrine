import type { PublicBatch } from './batch-analysis';

const configuredBase = import.meta.env.PUBLIC_CERTIFICATES_API_URL?.replace(/\/$/, '');
const adminBase = configuredBase || (import.meta.env.DEV ? 'http://localhost:8787' : '');
export const lookupBase = configuredBase || 'https://peregrine-certificates.peregrine-creative-group.workers.dev';

export class CertificateError extends Error {}

export async function lookupBatch(batch: string, signal: AbortSignal): Promise<PublicBatch> {
  const response = await fetch(`${lookupBase}/lookup?batch=${encodeURIComponent(batch)}`, { signal });
  if (response.status === 400) {
    throw new CertificateError('Start your lot number with a letter or number. Use only letters, numbers, spaces, /, _, . or -.');
  }
  if (response.status === 404) {
    throw new CertificateError('We couldn’t find a certificate for this lot number. Check the number printed on your bottle and try again.');
  }
  if (!response.ok) throw new CertificateError('We couldn’t check your lot number. Please try again later.');
  return response.json();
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

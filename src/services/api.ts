import { getToken } from './session';
import { API_PAY, API_VIDEO, isConfigured } from '../config';

// HTTPS-only fetch with timeout; errors carry the HTTP status
export async function call(base: string, path: string, init?: RequestInit) {
  if (!isConfigured(base)) throw new Error('NOT_CONFIGURED');
  const token = await getToken();
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 15000);
  try {
    const r = await fetch(base + path, { ...init, signal: ctl.signal, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r;
  } finally { clearTimeout(t); }
}

export async function startPayment(contractId: string): Promise<{ ref: string; payUrl: string }> {
  const d = await (await call(API_PAY, '/api/pay/start', { method: 'POST', body: JSON.stringify({ contractId }) })).json();
  // Only accept the official gateway host to prevent redirect tampering
  if (typeof d.ref !== 'string' || !String(d.payUrl).startsWith('https://payment.zarinpal.com/')) throw new Error('BAD_RESPONSE');
  return d;
}
export async function fetchPaidContract(ref: string): Promise<string> {
  return (await call(API_PAY, '/api/contracts/download?ref=' + encodeURIComponent(ref))).text();
}
export interface Video { id: string; title: string; channel: string; thumb: string; publishedAt: string }
export async function fetchVideos(): Promise<Video[]> {
  const d = await (await call(API_VIDEO, '/api/videos')).json();
  return Array.isArray(d) ? d.filter((v: Video) => /^[\w-]{11}$/.test(v.id)) : [];
}

import { call } from './api';
import { API_PAY } from '../config';
import { setSession } from './session';

// Accepts Persian/Arabic digits and +98 / 98 / 0 prefixes; returns 09xxxxxxxxx or ''
export function normalizePhone(raw: string): string {
  let d = raw.replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 1776)).replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 1632)).replace(/\D/g, '');
  if (d.startsWith('98')) d = '0' + d.slice(2);
  return /^09\d{9}$/.test(d) ? d : '';
}
export const toLatinDigits = (s: string) => s.replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 1776)).replace(/\D/g, '');

export async function requestOtp(name: string, phone: string) {
  await call(API_PAY, '/api/auth/request', { method: 'POST', body: JSON.stringify({ name, phone }) });
}
export async function verifyOtp(phone: string, code: string) {
  const d = await (await call(API_PAY, '/api/auth/verify', { method: 'POST', body: JSON.stringify({ phone, code }) })).json();
  if (typeof d.token !== 'string' || d.token.length < 32) throw new Error('BAD_RESPONSE');
  await setSession(d.token, String(d.name || ''));
}

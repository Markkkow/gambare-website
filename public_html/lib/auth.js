import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { json } from './supabase.js';

const COOKIE = 'gambare_staff';
const SESSION_SECONDS = 12 * 60 * 60;
const MIN_PASSWORD = 12;

const password = () => process.env.KASIR_PASSWORD || '';
const serverSecret = () => process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';

// Login terkunci total sampai password kasir diatur di Vercel.
export function loginConfigured() {
  return password().length >= MIN_PASSWORD && serverSecret() !== '';
}

const digest = value => createHash('sha256').update(String(value)).digest();
export const passwordMatches = input => loginConfigured() && timingSafeEqual(digest(input), digest(password()));

// Ditandatangani dengan secret server + password, jadi mengganti password
// otomatis mengeluarkan semua perangkat yang masih login.
const sign = expires => createHmac('sha256', digest(`${serverSecret()}|${password()}`)).update(`staff|${expires}`).digest('hex');

const cookie = (value, maxAge) => `${COOKIE}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`;
export const clearedCookie = () => cookie('', 0);
export function sessionCookie() {
  const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  return cookie(`${expires}.${sign(expires)}`, SESSION_SECONDS);
}

export function isStaff(request) {
  if (!loginConfigured()) return false;
  const match = (request.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d+)\\.([0-9a-f]{64})(?:;|$)`));
  if (!match || Number(match[1]) <= Date.now() / 1000) return false;
  return timingSafeEqual(Buffer.from(match[2]), Buffer.from(sign(match[1])));
}

// Membungkus endpoint supaya hanya bisa dipakai kasir yang sudah login.
export function staffOnly(handler) {
  return request => isStaff(request)
    ? handler(request)
    : json({ success: false, message: 'Silakan login sebagai kasir.' }, 401);
}

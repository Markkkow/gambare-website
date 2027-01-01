import { json } from '../lib/supabase.js';
import { isStaff, loginConfigured, passwordMatches, sessionCookie, clearedCookie } from '../lib/auth.js';

// GET = cek sesi, POST = login, DELETE = keluar
async function staffLogin(request) {
  if (request.method === 'GET') return json({ success: true, loggedIn: isStaff(request) });

  if (request.method === 'DELETE') {
    const res = json({ success: true });
    res.headers.set('Set-Cookie', clearedCookie());
    return res;
  }
  if (request.method !== 'POST') return json({ success: false, message: 'Method tidak diizinkan.' }, 405);
  if (!loginConfigured()) {
    return json({ success: false, message: 'Login belum aktif. Atur KASIR_PASSWORD (minimal 12 karakter) di Vercel.' }, 503);
  }

  let input;
  try { input = await request.json(); }
  catch { return json({ success: false, message: 'Data JSON tidak valid.' }, 400); }

  if (!passwordMatches(input?.password ?? '')) {
    await new Promise(resolve => setTimeout(resolve, 800)); // memperlambat tebak-tebakan
    return json({ success: false, message: 'Password salah, coba lagi.' }, 401);
  }
  const res = json({ success: true });
  res.headers.set('Set-Cookie', sessionCookie());
  return res;
}

export default { fetch: staffLogin };

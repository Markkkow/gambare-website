import { json, supabaseRest } from '../lib/supabase.js';
import { staffOnly } from '../lib/auth.js';

async function checkoutBooking(request) {
  if (request.method !== 'POST') return json({ success: false, message: 'Method tidak diizinkan.' }, 405);
  try {
    let input;
    try { input = await request.json(); }
    catch { return json({ success: false, message: 'Data JSON tidak valid.' }, 400); }

    if (!input.id) return json({ success: false, message: 'ID booking wajib diisi.' }, 400);

    await supabaseRest(`bookings?id=eq.${encodeURIComponent(input.id)}`, {
      method: 'DELETE', headers: { Prefer: 'return=minimal' }
    });
    return json({ success: true });
  } catch (err) {
    console.error(err);
    return json({ success: false, message: err.message || 'Gagal menghapus booking.' }, 500);
  }
}

export default { fetch: staffOnly(checkoutBooking) };

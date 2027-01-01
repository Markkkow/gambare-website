import { json, supabaseRest, cleanText } from '../lib/supabase.js';
import { staffOnly } from '../lib/auth.js';
import { TOTAL_TABLES } from '../lib/settings.js';
import { DINE_IN, ONLY_DINE_IN, orderText } from '../lib/orders.js';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// Kasir: semua pesanan di tempat yang belum selesai, yang paling lama di atas.
const listOrders = staffOnly(async () => {
  const rows = await supabaseRest(`bookings?${ONLY_DINE_IN}&select=id,name,notes,created_at&order=created_at.asc`);
  return json({ success: true, orders: (rows || []).map(r => ({ id: r.id, name: r.name, notes: r.notes || '', createdAt: r.created_at })) });
});

// Customer: kirim pesanan dari meja.
async function createOrder(request) {
  let input;
  try { input = await request.json(); } catch { input = null; }
  if (!input || typeof input !== 'object') return json({ success: false, message: 'Data pesanan tidak valid.' }, 400);

  const table = Number(input.table);
  if (!Number.isInteger(table) || table < 1 || table > TOTAL_TABLES)
    return json({ success: false, message: `Nomor meja harus 1 sampai ${TOTAL_TABLES}.` }, 400);
  const name = cleanText(input.name).slice(0, 60);
  if (!name) return json({ success: false, message: 'Nama wajib diisi.' }, 400);
  const notes = orderText(input.items, cleanText(input.note).slice(0, 300));
  if (!notes) return json({ success: false, message: 'Menu sudah berubah. Muat ulang halaman, lalu coba lagi.' }, 400);
  if (!UUID.test(input.requestId || '')) return json({ success: false, message: 'Data pesanan tidak valid.' }, 400);

  // Kalau koneksi putus lalu customer menekan kirim lagi, pesanan yang sama tidak masuk dua kali.
  const id = input.requestId.toLowerCase();
  const existing = await supabaseRest(`bookings?id=eq.${id}&select=id`);
  if (!existing?.length) {
    const [date, time] = new Date(Date.now() + 7 * 3600e3).toISOString().split('T'); // WIB
    await supabaseRest('bookings', {
      method: 'POST', headers: { Prefer: 'return=minimal' },
      body: JSON.stringify([{
        id, name: `Meja ${table} · ${name}`, phone: '-', date, time: time.slice(0, 5),
        floor: DINE_IN, tables: 1, guests: 1, notes
      }])
    });
  }
  return json({ success: true });
}

async function orders(request) {
  try {
    if (request.method === 'GET') return await listOrders(request);
    if (request.method === 'POST') return await createOrder(request);
    return json({ success: false, message: 'Method tidak diizinkan.' }, 405);
  } catch (err) {
    console.error(err);
    return json({ success: false, message: 'Pesanan gagal diproses.' }, 500);
  }
}

export default { fetch: orders };

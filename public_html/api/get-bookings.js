import { json, supabaseRest, validDate } from '../lib/supabase.js';
import { slotAvailability } from '../lib/tables.js';
import { NO_DINE_IN } from '../lib/orders.js';
import { TOTAL_TABLES } from '../lib/settings.js';
import { staffOnly } from '../lib/auth.js';

async function getBookings(request) {
  try {
    const url = new URL(request.url);
    const date = url.searchParams.get('date');
    if (!validDate(date)) return json({ success: false, message: 'Parameter tanggal tidak valid.' }, 400);

    const rows = await supabaseRest(
      `bookings?date=eq.${encodeURIComponent(date)}&${NO_DINE_IN}&select=id,name,phone,date,time,floor,tables,guests,notes,created_at&order=time.asc`
    );

    const bookings = (rows || []).map(b => ({
      id: b.id, name: b.name, phone: b.phone, date: b.date,
      time: String(b.time || '').slice(0, 5), floor: b.floor, tables: b.tables,
      guests: b.guests, notes: b.notes || '', status: 'pending', createdAt: b.created_at
    }));

    // Jam tersibuk hari itu, untuk ringkasan di halaman kasir
    const busiest = slotAvailability(rows).reduce((a, b) => (b.booked > a.booked ? b : a));
    return json({ success: true, date, bookings, total: TOTAL_TABLES, busiest });
  } catch (err) {
    console.error(err);
    return json({ success: false, message: err.message || 'Gagal memuat booking.' }, 500);
  }
}

export default { fetch: staffOnly(getBookings) };

import { json, supabaseRest, validDate } from '../lib/supabase.js';
import { slotAvailability } from '../lib/tables.js';
import { NO_DINE_IN } from '../lib/orders.js';
import { TOTAL_TABLES } from '../lib/settings.js';

async function getAvailability(request) {
  try {
    const url = new URL(request.url);
    const date = url.searchParams.get('date');
    if (!validDate(date)) return json({ success: false, message: 'Parameter tanggal tidak valid.' }, 400);

    const rows = await supabaseRest(`bookings?date=eq.${encodeURIComponent(date)}&${NO_DINE_IN}&select=time,tables`);

    return json({ success: true, date, total: TOTAL_TABLES, slots: slotAvailability(rows) });
  } catch (err) {
    console.error(err);
    return json({ success: false, message: 'Gagal mengecek ketersediaan.' }, 500);
  }
}

export default { fetch: getAvailability };

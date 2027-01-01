import { json, supabaseRest, validDate, cleanPhone, cleanText } from '../lib/supabase.js';
import { bookedDuring, slotPassed, SLOTS } from '../lib/tables.js';
import { DINE_IN, NO_DINE_IN } from '../lib/orders.js';
import { TOTAL_TABLES } from '../lib/settings.js';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

async function saveBooking(request) {
  if (request.method !== 'POST') return json({ success: false, message: 'Method tidak diizinkan.' }, 405);
  try {
    let input;
    try { input = await request.json(); }
    catch { return json({ success: false, message: 'Data JSON tidak valid.' }, 400); }

    for (const field of ['name', 'phone', 'date', 'time', 'floor', 'tables', 'guests']) {
      if (input[field] === undefined || input[field] === null || input[field] === '') {
        return json({ success: false, message: `Field '${field}' wajib diisi.` }, 400);
      }
    }
    if (!validDate(input.date)) return json({ success: false, message: 'Format tanggal tidak valid.' }, 400);
    if (!SLOTS.includes(input.time)) return json({ success: false, message: 'Jam kedatangan tidak valid.' }, 400);

    if (cleanText(input.floor) === DINE_IN) return json({ success: false, message: 'Lantai tidak valid.' }, 400);

    const tables = Number.parseInt(input.tables, 10);
    const guests = Number.parseInt(input.guests, 10);
    if (!Number.isInteger(tables) || tables < 1 || tables > TOTAL_TABLES)
      return json({ success: false, message: 'Jumlah meja tidak valid.' }, 400);
    if (!Number.isInteger(guests) || guests < 1)
      return json({ success: false, message: 'Jumlah tamu tidak valid.' }, 400);

    const existing = await supabaseRest(`bookings?date=eq.${encodeURIComponent(input.date)}&${NO_DINE_IN}&select=id,time,tables`);

    // Kalau koneksi putus lalu customer menekan kirim lagi, booking yang sama tidak tersimpan dua kali.
    const requestId = UUID.test(input.requestId || '') ? input.requestId.toLowerCase() : null;
    if (requestId && existing?.some(b => b.id === requestId)) return json({ success: true, id: requestId });

    if (slotPassed(input.date, input.time))
      return json({ success: false, message: `Jam ${input.time} sudah lewat. Silakan pilih jam lain.` }, 409);

    const available = Math.max(0, TOTAL_TABLES - bookedDuring(existing, input.time));
    if (tables > available)
      return json({ success: false, message: `Meja tidak cukup untuk jam ${input.time}. Sisa: ${available} meja.` }, 409);

    const payload = [{
      ...(requestId && { id: requestId }),
      name: cleanText(input.name), phone: cleanPhone(input.phone), date: input.date,
      time: input.time, floor: cleanText(input.floor), tables, guests,
      notes: cleanText(input.notes || '')
    }];

    const inserted = await supabaseRest('bookings', {
      method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(payload)
    });
    return json({ success: true, id: inserted?.[0]?.id || null });
  } catch (err) {
    console.error(err);
    return json({ success: false, message: 'Gagal menyimpan booking.' }, 500);
  }
}

export default { fetch: saveBooking };

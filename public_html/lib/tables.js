import { TOTAL_TABLES, SEATING_MINUTES, FIRST_SLOT, LAST_SLOT } from './settings.js';

const toMinutes = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
const toTime = n => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;

export const SLOTS = [];
for (let m = toMinutes(FIRST_SLOT); m <= toMinutes(LAST_SLOT); m += 30) SLOTS.push(toTime(m));

// Meja terpakai terbanyak selama kunjungan yang mulai pada `time`.
// Booking siang tidak lagi memakan meja untuk malam.
export function bookedDuring(bookings, time) {
  const start = toMinutes(time);
  const list = (bookings || []).map(b => ({ start: toMinutes(b.time), tables: Number(b.tables) || 0 }));
  const usedAt = at => list.reduce((sum, b) => sum + (b.start <= at && at < b.start + SEATING_MINUTES ? b.tables : 0), 0);
  const moments = [start, ...list.map(b => b.start).filter(s => s > start && s < start + SEATING_MINUTES)];
  return Math.max(...moments.map(usedAt));
}

// Apakah jam ini sudah lewat, menurut waktu Medan (WIB)?
export function slotPassed(date, time, now = Date.now()) {
  const wib = new Date(now + 7 * 60 * 60 * 1000).toISOString(); // 2027-01-01T15:05:...
  return `${date}T${time}` < wib.slice(0, 16);
}

export function slotAvailability(bookings) {
  return SLOTS.map(time => {
    const booked = bookedDuring(bookings, time);
    return { time, booked, available: Math.max(0, TOTAL_TABLES - booked) };
  });
}

import '../menu-data.js';

// Pesanan di tempat disimpan di tabel bookings dengan floor ini, jadi database tidak perlu diubah.
// Baris seperti ini bukan booking: tidak mengurangi meja dan tampil terpisah di kasir.
export const DINE_IN = 'Pesan di tempat';
export const ONLY_DINE_IN = `floor=eq.${encodeURIComponent(DINE_IN)}`;
export const NO_DINE_IN = `floor=neq.${encodeURIComponent(DINE_IN)}`;

const MAX_QTY = 50; // sama dengan cart.js
const rupiah = n => 'Rp ' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');

const products = new Map();
for (const category of globalThis.GAMBARE_MENU)
  for (const item of category.items)
    for (const { label, price } of item.options)
      products.set(item.id + (label ? ':' + label : ''), { name: item.name + (label ? ` (${label})` : ''), price });

// Nama dan harga selalu diambil dari menu di server, bukan dari browser customer.
// Mengembalikan null kalau isi keranjang tidak valid.
export function orderText(items, note) {
  if (!Array.isArray(items) || !items.length || items.length > products.size) return null;
  const lines = ['Pesanan:'];
  let total = 0;
  for (const { key, qty } of items.map(i => i || {})) {
    const product = products.get(key);
    if (!product || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return null;
    lines.push(`${qty}x ${product.name} - ${rupiah(qty * product.price)}`);
    total += qty * product.price;
  }
  lines.push('Estimasi total: ' + rupiah(total));
  if (note) lines.push('Catatan: ' + note);
  return lines.join('\n');
}

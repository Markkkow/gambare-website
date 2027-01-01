# Gambare House — Vercel + Supabase Setup

## 1. Buat project Supabase
Buat project Supabase Free, lalu buka SQL Editor dan jalankan isi `supabase.sql`.

## 2. Ambil Supabase URL dan Secret Key
Di Supabase Dashboard buka Project Settings / API Keys (atau Connect).
Gunakan **Secret key** (`sb_secret_...`) untuk backend. Jangan masukkan secret key ke index.html atau kasir.html.

## 3. Tambahkan Environment Variables di Vercel
Project Vercel > Settings > Environment Variables:

- `SUPABASE_URL` = URL project Supabase, misalnya `https://xxxx.supabase.co`
- `SUPABASE_SECRET_KEY` = secret key Supabase (`sb_secret_...`)
- `KASIR_PASSWORD` = password baru untuk kasir, minimal 12 karakter. Jangan pakai PIN lama dan jangan tulis di file mana pun.

Tanpa `KASIR_PASSWORD`, halaman kasir terkunci. Mengganti nilainya (lalu redeploy) mengeluarkan semua perangkat yang masih login. `PUBLIC_API_KEY` tidak dipakai lagi dan boleh dihapus.

Aktifkan untuk Production, Preview, dan Development bila perlu.

## 4. Upload / push file
Gunakan struktur:

```
/
├── index.html
├── kasir.html
├── api/
│   ├── staff-login.js
│   ├── get-bookings.js
│   ├── get-availability.js
│   ├── save-booking.js
│   ├── orders.js         ← pesanan dari meja
│   └── checkout-booking.js
├── lib/
│   ├── settings.js   ← jumlah meja & durasi kunjungan
│   ├── tables.js
│   ├── auth.js
│   └── supabase.js
└── ... folder images/files milik project lama
```

File PHP lama (`api/*.php`) dan folder `data/bookings.json` tidak diperlukan lagi.

## 5. Redeploy
Setelah Environment Variables disimpan, lakukan redeploy.

## 6. Tes endpoint
Buka:

`https://DOMAIN-KAMU.vercel.app/api/get-availability?date=2026-08-11`

Jika benar, hasilnya diawali `{"success":true` dan berisi sisa meja per jam.

Lalu buka `/api/get-bookings?date=2026-08-11` di jendela incognito. Hasilnya harus `Silakan login sebagai kasir.`

## Perilaku checkout
Saat kasir menekan `Tandai Selesai`, endpoint `checkout-booking` menjalankan DELETE di Supabase. Booking hilang dari dashboard dan meja langsung kembali tersedia.

## Pesanan dari meja
Pesanan dari meja disimpan di tabel `bookings` dengan `floor = 'Pesan di tempat'`, jadi tidak perlu mengubah database. Pesanan ini tidak mengurangi sisa meja dan tampil di bagian "Pesanan dari Meja" di kasir. Harga diambil dari `menu-data.js` di server.

## Stok Kitchen (kasir.html → menu "Stok Kitchen")
Jalankan ulang `supabase.sql` di SQL Editor (aman dijalankan berkali-kali) untuk membuat tabel `stock_items`, `stock_movements`, dan view `stock_levels`.
Endpoint baru: `api/stock-items.js` (daftar & tambah/hapus barang) dan `api/stock-movements.js` (catat masuk/keluar & laporan per periode, tanggal dihitung WIB).
`supabase.sql` juga mengisi 49 barang dari `10_2026_KITCHEN_SO_GAMBARE.xlsx` (Kode Barang → supplier, Kebutuhan, Ket. Kebutuhan, Merk). Stok awal semua 0 — isi lewat "Barang Masuk".

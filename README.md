# Kulakno — Platform Group-Buying Bahan Baku & Kemasan UMKM

Aplikasi web *group-buying* bahan baku dan kemasan kuliner (Malang & sekitarnya) berbasis **Next.js 16 (App Router, JavaScript)**, **Tailwind CSS 4**, dan **Supabase** (`@supabase/supabase-js`, `@supabase/ssr`, PostgreSQL, Auth, Storage) untuk dideploy ke **Vercel**.

Pelaku usaha kuliner (**UMKM**) tetap memperoleh **harga grosir meskipun membeli dalam kuantitas kecil** ketika kuota pembelian kolektif barang mencapai **100%**. Pembayaran dilakukan dengan simulasi **DP** saat *checkout* untuk mengunci slot kuota, dan pelunasan sisa **COD** saat serah terima barang yang dikelola oleh **Admin Kulakno** tanpa membocorkan identitas **Supplier**.

## Fitur Utama & 3 Role

1. **UMKM:** Menelusuri landing page katalog (`/`), memantau progres kuota 100% dan sisa slot, mengisi keranjang & *checkout* (DP + pembuatan/pengaitan akun), memantau PO dan rincian DP/COD di `/umkm` (yang juga menyediakan katalog & kuota bahan baku), serta konfirmasi via WhatsApp.
2. **Supplier:** Mendaftar sebagai mitra pasokan (`/supplier/daftar`), menunggu verifikasi Admin, lalu mengelola barang pasokan, harga grosir, target kuota 100%, foto, varian, dan memantau PO terkait tanpa data pribadi UMKM di `/supplier`.
3. **Admin:** Memantau seluruh barang, kuota, dan PO di `/admin`, menyetujui/menonaktifkan izin tayang & verifikasi supplier (tanpa menginput barang baru atas nama supplier), mengelola status PO & pelunasan COD, kategori, banner, ulasan, pengaturan toko, akun, log aktivitas, dan ekspor CSV.

## Langkah Awal

1. **Siapkan proyek Supabase** dan jalankan seluruh isi `docs/schema.sql` di **SQL Editor** Supabase.
2. **Buat file `.env.local`** dari `.env.example`, lalu isi seluruh variabel server tanpa awalan `NEXT_PUBLIC_`.
3. **Jalankan di lokal:**
   ```bash
   npm install
   npm run dev
   ```
   Buka `http://localhost:3000`.

## Isi Repo

| File atau folder | Isi |
| --- | --- |
| `AGENTS.md` | Aturan domain, keamanan, dan alur kerja agen AI untuk Kulakno |
| `DESIGN.md` | Panduan sistem desain, antarmuka, dan arsitektur halaman Kulakno |
| `PROMPTS.md` | Jurnal prompt US-01 sampai US-53 serta catatan perbaikan |
| `docs/` | PRD, user stories, rancangan teknis, dan skema database (`docs/schema.sql`) |
| `lib/` | Helper Supabase server-only, identitas toko, kalkulasi DP+COD, validasi, format |
| `app/` | Halaman publik, autentikasi, dashboard UMKM/Supplier/Admin, dan API routes |
| `components/` | Komponen antarmuka |
| `proxy.js` | Proteksi rute `/admin`, `/supplier`, dan `/umkm` di Next.js 16 |

## Aturan Keamanan Penting

- Semua akses Supabase, kunci API, dan validasi role/kepemilikan hanya berjalan di sisi server.
- Tidak ada environment variable berawalan `NEXT_PUBLIC_`.
- Identitas asli supplier tidak pernah ditampilkan di halaman publik maupun dashboard UMKM.

## Tentang aplikasi ini

- **Nama usaha:** Kulakno — Group-Buying Bahan Baku & Kemasan UMKM Malang
- **Pembuat:** Tim Kulakno
- **Link aplikasi:** (isi URL deploy Vercel)
- **Fitur yang dikerjakan:** US-01 sampai US-53 (katalog group-buying kuota 100%, keranjang & checkout DP + COD, 3 role UMKM/Supplier/Admin, AI deskripsi & tanya jawab, moderasi, laporan CSV, dan keamanan berlapis)

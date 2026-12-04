# AGENTS.md — Kulakno

## 1. Peran & Tujuan Proyek
**Kulakno** adalah aplikasi web *group-buying* bahan baku dan kemasan kuliner (Malang & sekitarnya) berbasis **Next.js 16 (App Router, JavaScript)**, **Tailwind CSS 4**, dan **Supabase** (`@supabase/supabase-js`, `@supabase/ssr`, PostgreSQL, Auth, Storage) untuk dideploy ke **Vercel**.

Aturan inti domain:
- **Harga Grosir & Kuota 100%:** Pembelian UMKM berhak atas harga grosir ketika kuota kolektif barang mencapai **100%**.
- **Pembayaran DP + COD:** Simulasi pembayaran **DP** saat *checkout* mengunci slot dan mengurangi sisa slot/memperbarui progres kuota 100% di server; pelunasan sisa **COD** dilakukan saat serah terima barang.
- **3 Role Dunia Nyata:**
  1. `umkm`: Pelaku usaha kuliner pembeli kolektif (*landing page* publik `/`, *checkout* + buat/kaitkan akun lalu arahkan ke login, dan Dashboard `/umkm` yang tetap memuat akses katalog & kuota bahan baku).
  2. `supplier`: Mitra penyedia pasokan yang mengelola barang & kuota miliknya sendiri di Dashboard `/supplier` setelah terverifikasi.
  3. `admin`: Koordinator operasional & PO Kulakno di `/admin` yang mengelola izin tayang/upload barang (tanpa menginput barang baru atas nama supplier), memantau kuota 100%, mengelola status PO & pelunasan COD, serta mengatur sistem.
- **Anti-Bypass / Kerahasiaan Supplier:** Identitas asli supplier (nama usaha/pabrik, kontak, merek dagang, alamat gudang) **dilarang ditampilkan** di halaman publik maupun di sisi/dashboard UMKM.

## 2. Aturan Teknis & Keamanan Wajib
- **Server-Side Only untuk Data & Mutasi:** Ambil data dan jalankan semua mutasi/validasi sesi, role, dan kepemilikan di sisi server (`Server Component`, `Server Action`, `Route Handler`, dan `proxy.js` di Next.js 16).
- **Environment Variables:** Gunakan nama variabel tanpa awalan `NEXT_PUBLIC_` (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, serta kunci AI/layanan di server). Jangan pernah mengekspos *secret key* ke browser.
- **Next.js 16 Conventions:** Selalu `await params` dan `await searchParams` bila diperlukan; gunakan `proxy.js` untuk proteksi rute `/admin`, `/supplier`, dan `/umkm`.
- **Jangan Sentuh Git:** Jangan jalankan perintah `git` (`commit`, `checkout`, `push`, dll.) kecuali diminta secara eksplisit.

## 3. Alur Kerja Saat Mengerjakan User Story
1. Baca `AGENTS.md`, `docs/PRD.md`, dan `docs/user-stories.md` sesuai kebutuhan fitur yang dikerjakan.
2. Kerjakan satu *user story* (`US-xx`) secara fokus sesuai kriteria selesai dan jaga kompatibilitas dengan skema database & RLS.
3. Setelah selesai, catat ringkasan hasil dan perbaikan di `PROMPTS.md`.
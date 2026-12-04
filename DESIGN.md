# Desain Sistem & Antarmuka — Kulakno

## 1. Gambaran Umum & Identitas Visual
**Kulakno** adalah platform *group-buying* bahan baku dan kemasan untuk pelaku usaha kuliner di Malang dan sekitarnya. Tampilan antarmuka dirancang agar jelas, tepercaya, dan hemat langkah bagi pelaku UMKM yang membandingkan harga normal vs harga grosir, memantau progres kuota menuju **100%**, serta melakukan transaksi dengan skema **DP + COD**.

- **Nada Visual:** Bersih, hangat, tegas, dan operasional—menekankan transparansi angka kuota, sisa slot, rincian DP/COD, serta keamanan alur transaksi.
- **Mode Tampilan:** Mendukung mode terang dan gelap (`US-25`) dengan kontras teks yang terjaga pada kedua mode.
- **Anti-Bypass Visual:** Nama asli usaha/pabrik, kontak langsung, merek dagang lokal, dan alamat gudang supplier tidak pernah ditampilkan pada kartu katalog, halaman detail, maupun tampilan UMKM.

## 2. Arsitektur Halaman & Rute
- **Landing Page Publik (`/`):**
  - Halaman paling pertama yang dibuka pengunjung tanpa login.
  - Baris navigasi/header atas memiliki tombol aksi cepat di pojok untuk **Login** dan **Cek Kuota** (mengarah/menyorot progres kuota 100%).
  - Menampilkan katalog bahan baku & kemasan dari database, harga normal vs harga grosir, progres kuota menuju **100%**, sisa slot, filter kategori, pencarian, dan urutan (`US-01`, `US-11`, `US-15`).
- **Halaman Detail Produk (`/produk/[id]`):**
  - Menampilkan galeri foto, kategori, nama, satuan, harga normal vs harga grosir, target & progres kuota 100%, sisa slot, pilihan varian/kuantitas, kalkulasi DP + COD, tombol pesan WhatsApp (`US-02`, `US-03`, `US-12`, `US-18`, `US-48`), ulasan (`US-38`), dan tanya jawab AI (`US-50`).
- **Halaman Login & Onboarding UMKM:**
  - Pengunjung/UMKM dapat memilih barang, mengisi data usaha serta pembuatan/pengaktifan akun saat *checkout*, lalu diarahkan ke halaman login agar masuk dengan sesi resmi (`US-04`, `US-21`).
  - Login memverifikasi role di server dan mengarahkan pengguna ke dashboard sesuai role.
- **Dashboard UMKM (`/umkm`):**
  - Terproteksi login & role `umkm`.
  - Menampilkan daftar PO/pesanan milik UMKM, progres kuota 100%, status PO, nominal **DP** terkonfirmasi, sisa tagihan **COD** saat serah terima, serta tetap menyediakan akses **Katalog & Kuota Bahan Baku** di dalam dashboard (`US-06`, `US-21`).
- **Dashboard Supplier (`/supplier`):**
  - Terproteksi login & role `supplier` (serta status verifikasi/izin upload sesuai aturan).
  - Menampilkan daftar barang pasokan milik sendiri, progres kuota 100%, form tambah/ubah/hapus barang, unggah foto/AI deskripsi, dan rekap PO terkait (`US-07`–`US-10`, `US-14`, `US-29`, `US-51`).
- **Panel Admin (`/admin`):**
  - Terproteksi login & role `admin`.
  - Menyediakan ringkasan operasional, kontrol izin tayang/upload barang (tanpa menginput barang baru atas nama supplier), pengelolaan status PO & pelunasan **COD** saat serah terima, verifikasi supplier/akun, kategori, banner, pengaturan toko/WA, moderasi ulasan, log aktivitas, dan ekspor CSV (`US-06`, `US-30`–`US-35`, `US-39`, `US-41`–`US-45`, `US-47`, `US-52`, `US-53`).

## 3. Komponen Utama & Pola Interaksi
- **Kartu Produk (`KartuProduk`):** Memuat foto utama, badge status kuota (misalnya `Kuota 100%`, `Hampir Penuh`), kategori, nama barang, satuan, harga grosir & harga normal, *progress bar* menuju 100%, serta sisa slot.
- **Panel Kalkulasi DP + COD:** Menampilkan total harga grosir berdasarkan jumlah slot/varian, nominal **DP** untuk mengunci slot (simulasi pembayaran non-gateway), dan sisa pelunasan **COD** saat serah terima barang.
- **Kontrol Status & Umpan Balik:** Setiap aksi mutasi menampilkan status *loading* yang jelas, pesan error per field atau ringkasan yang ramah, serta konfirmasi sebelum aksi destruktif (seperti menghapus barang atau mengunci status PO/COD).

## 4. Keamanan & Batasan Teknis
- Seluruh akses ke `/admin`, `/supplier`, dan `/umkm` diperiksa di sisi server (`proxy.js` serta Server Component / Server Action / Route Handler).
- Klien Supabase di browser tidak memakai *secret key* dan tidak menyimpan variabel rahasia dengan awalan `NEXT_PUBLIC_`.
- Data sensitif supplier (`nama_usaha`, `kontak_wa`, `alamat_gudang`) tidak pernah dikirim ke *payload* publik maupun UMKM.
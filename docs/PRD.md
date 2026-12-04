# PRD: Kulakno — Platform Group-Buying Bahan Baku & Kemasan UMKM

## Tujuan

Menyediakan platform *group-buying* bahan baku dan kemasan untuk pelaku UMKM kuliner (kafe, warung kopi, rumah makan, dan katering), sehingga pelaku usaha tetap memperoleh **harga grosir meskipun membeli dalam kuantitas kecil** apabila kuota pembelian kolektif mencapai **100%**.

## Pengguna & Hak Akses (3 Role Dunia Nyata)

| Role | Definisi & Peran Nyata | Kebutuhan & Hak Akses |
| --- | --- | --- |
| **UMKM** | Pelaku usaha kuliner (kafe, warkop, resto, warung makan, katering) sebagai pembeli kolektif | Menelusuri *landing page* publik (`/`), tombol pojok **Login** & **Cek Kuota**, melihat katalog, harga normal vs harga grosir, sisa slot, dan progres kuota 100%; mengisi data usaha & pembuatan akun saat *checkout* (lalu diarahkan ke login), melakukan simulasi **DP** untuk mengunci slot, masuk ke **Dashboard UMKM** (`/umkm`) untuk memantau progres kuota, status PO, nominal DP, sisa **COD**, serta tetap mengakses katalog & kuota bahan baku di dalam dashboard. |
| **Supplier** | Mitra penyedia pasokan (distributor, agen grosir, atau produsen/home-industry bahan baku & kemasan) | Mendaftar akun/profil mitra supplier (menunggu verifikasi Admin), masuk ke **Dashboard Supplier** (`/supplier`) yang terproteksi login & role, mengelola barang miliknya sendiri (harga grosir, satuan, target kuota 100%, stok/kapasitas), memantau progres kuota barangnya, dan menyiapkan pasokan saat PO diproses. |
| **Admin** | Koordinator operasional & PO Kulakno (tim pengelola platform) | Masuk ke panel `/admin` yang terproteksi login & role, memverifikasi akun supplier dan mengatur izin tayang/upload barang (memantau & mengatur boleh/tidaknya barang diunggah/ditayangkan, **tanpa** menginput barang baru atas nama supplier), memantau pencapaian kuota 100%, mengelola status PO dan pelunasan **COD** saat serah terima, mengatur kategori/banner/pengaturan, memoderasi ulasan, serta memantau log aktivitas dan laporan. |

## Alur Navigasi, Onboarding & Proteksi

1. **Landing Page Publik (`/`):** Halaman paling pertama yang dibuka pengunjung tanpa login. Di pojok tersedia tombol **Login** dan **Cek Kuota** (progres kuota menuju 100%).
2. **Alur UMKM Pertama Kali:** Pengunjung/UMKM memilih barang & kuantitas tanpa harus login di awal, mengisi data usaha serta pembuatan/pengaktifan akun saat *checkout*, lalu diarahkan ke halaman **Login** agar masuk dengan sesi resmi ke **Dashboard UMKM**.
3. **Proteksi Rute & Mutasi:** Halaman `/admin`, `/supplier`, dan `/umkm` wajib dilindungi (mengarahkan ke login jika belum login atau role tidak sesuai), dan seluruh mutasi data divalidasi di sisi server.
4. **Katalog di Dalam Dashboard UMKM:** Selain riwayat PO, progres kuota 100%, dan status DP + COD, di dalam Dashboard UMKM tetap tersedia akses katalog & kuota bahan baku.

## Aturan Bisnis, Pembayaran & Kerahasiaan (Anti-Bypass)

1. **Mekanisme Harga Grosir Kuota 100%:** Setiap barang memiliki target kuota kolektif (`target_kuota`). Pembelian dalam kuantitas kecil tetap berhak atas harga grosir setelah akumulasi pesanan kolektif (`kuota_terkumpul`) mencapai **100%**.
2. **Skema Pembayaran (DP + COD):** UMKM melakukan pembayaran uang muka (**DP**, dalam mode simulasi pembayaran non-gateway saat *checkout*) untuk mengunci slot pembelian kolektif menuju kuota 100% sehingga sisa slot langsung berkurang. Pelunasan sisa tagihan dilakukan secara **COD / bayar di tempat saat serah terima barang** dan diperbarui status pelunasannya oleh Admin di panel pengelolaan PO.
3. **Kerahasiaan Identitas Supplier (Anti-Bypass):** Nama asli, nama usaha/pabrik, merek dagang lokal, nomor kontak, dan alamat gudang supplier **dilarang ditampilkan** di halaman publik maupun di dashboard/halaman UMKM untuk mencegah transaksi langsung di luar platform. Semua barang ditampilkan atas nama **Kulakno** atau kode batch internal.
4. **Pemisahan Tugas Supplier vs Admin:** Supplier mengelola barang pasokannya sendiri; Admin memantau seluruh katalog, kuota, dan PO serta mengatur izin upload/tayang barang tanpa menginput barang baru atas nama supplier.
5. **Komunikasi & PO Terpusat:** Seluruh komunikasi pemesanan, konfirmasi DP/COD, jadwal distribusi, dan komplain dikoordinasikan melalui Admin Kulakno.
6. **Verifikasi Supplier:** Akun supplier yang mendaftar melalui form registrasi berstatus menunggu persetujuan Admin sebelum barangnya dapat ditayangkan di katalog publik.

## Ruang Lingkup

### 1. Wajib (US-01 sampai US-06 — Syarat Lulus)

| Fitur | User Story | Penyesuaian Domain Kulakno |
| --- | --- | --- |
| Katalog bahan baku dari database | US-01 | *Landing page* `/` menampilkan produk dari Supabase (server-side), tombol pojok Login & Cek Kuota, harga grosir/normal, progres kuota 100%, sisa slot, tanpa identitas supplier |
| Halaman detail bahan baku | US-02 | Menampilkan spesifikasi, satuan, harga grosir, target & progres kuota 100%, sisa slot, tanpa identitas supplier, serta `notFound()` bila tidak ada |
| Pesan / konfirmasi via WhatsApp | US-03 | Mengirim rincian pesanan bahan baku, kuantitas, dan info harga/kuota ke nomor Kulakno |
| Login & autentikasi multi-role | US-04 | Login Supabase Auth di server dengan pengalihan sesuai role (`admin`, `supplier`, `umkm`) dan tombol keluar |
| Ganti password pengguna | US-05 | Penggantian password akun login dengan validasi minimal 8 karakter & konfirmasi di server |
| Proteksi halaman & mutasi server | US-06 | Proteksi rute `/admin`, `/supplier`, `/umkm` serta verifikasi sesi & role di setiap mutasi server |

### 2. Bonus Inti (US-07 sampai US-14)

- **US-07:** List produk & kuota di dashboard sesuai role (Supplier melihat miliknya; Admin memantau tanpa input barang baru supplier).
- **US-08:** Tambah barang *group-buying* (harga grosir/normal, satuan, target kuota 100%, slot).
- **US-09:** Ubah data barang & kuota dengan cek login & role/kepemilikan di server.
- **US-10:** Hapus barang dengan konfirmasi & validasi server.
- **US-11:** Filter kategori & pencarian nama barang.
- **US-12:** Pilih kuantitas atau varian kemasan sebelum pesan/checkout dan sertakan di pesan WA.
- **US-13:** Dukungan PWA (`manifest` + ikon di `public/icons`).
- **US-14:** Deskripsi barang otomatis via Gemini API di server tanpa identitas supplier.

### 3. Bonus Lanjutan (US-15 sampai US-50) & Tambahan di Luar 50 (US-51 sampai US-53)

- **US-15 – US-20:** Urutkan query DB, paginasi/muat lebih banyak, produk terkait, galeri foto, status stok/kuota, harga coret & badge kuota.
- **US-21:** Keranjang persisten, form data UMKM + pembuatan/pengaktifan akun saat *checkout* (arahkan ke login), simulasi bayar **DP** (mengurangi sisa slot & memperbarui progres 100%), sisa **COD**, **Dashboard UMKM** (`/umkm` termasuk akses katalog & kuota bahan baku), dan kirim ringkasan WA.
- **US-22 – US-28:** Halaman `/tentang` (SOP kuota 100% & DP + COD), salin/bagikan link, favorit lokal, mode gelap, `generateMetadata` & Open Graph, `sitemap.xml` & `robots.txt`, serta `not-found.jsx` & `loading.jsx`.
- **US-29 – US-35:** Upload foto ke Supabase Storage via server, ringkasan operasional `/admin`, kelola kategori, kontrol izin upload/tayang atau aktif/nonaktif oleh Admin (tanpa form input barang baru supplier), cari & paginasi list kelola di URL, validasi form per field di server, ekspor CSV.
- **US-36 – US-41:** Terakhir dilihat, bandingkan 2 produk, ulasan & rating UMKM, moderasi ulasan di admin, catat klik WA, 5 produk paling diminati.
- **US-42 – US-50:** Banner promo, pengaturan Kulakno dari admin, kelola akun/pendaftaran supplier/role, log aktivitas & kelola PO + pelunasan COD, impor CSV, urutan tampil produk, varian harga per ukuran, halaman `/kategori/[slug]`, asisten AI tanya jawab produk/kuota/DP+COD.
- **US-51 – US-53 (Tambahan di Luar US-50):**
  - **US-51:** Registrasi & Dashboard Supplier (`/supplier`) terproteksi login & role.
  - **US-52:** Kontrol izin upload/tayang barang oleh Admin (memantau & mengatur izin tayang/upload tanpa input barang baru supplier).
  - **US-53:** Simulasi pembayaran DP berhasil mengurangi sisa slot & memperbarui kuota 100%, serta pelunasan COD dicatat saat serah terima.

## Di Luar Ruang Lingkup

- Integrasi *payment gateway* otomatis / pembayaran produksi kartu kredit atau e-wallet langsung.
- Transaksi atau komunikasi langsung antara UMKM dan Supplier di luar alur Kulakno.
- Admin menginput barang baru atas nama supplier atau registrasi akun Admin terbuka dari publik.

## Kriteria Keberhasilan

- Aplikasi berjalan di Vercel dengan *landing page* publik (`/`), tombol pojok Login & Cek Kuota, alur onboarding akun UMKM saat *checkout* yang mengarahkan ke login, serta akses katalog & kuota bahan baku di dalam Dashboard UMKM.
- Tiga role (**UMKM**, **Supplier**, **Admin**) terpisah dan terproteksi di server; simulasi **DP** mengurangi sisa slot menuju **100%**; pelunasan **COD** dicatat saat serah terima; **identitas asli supplier tidak pernah bocor** ke publik maupun UMKM.
- Seluruh rahasia (`SUPABASE_SECRET_KEY`, kunci AI) hanya dipakai di sisi server.

## Batasan Teknis

- Next.js 16 (App Router, JavaScript), Tailwind CSS 4, Supabase (`@supabase/supabase-js`, `@supabase/ssr`, PostgreSQL, Auth, Storage), Vercel.
- Semua environment variable tanpa awalan `NEXT_PUBLIC_` (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, dll.).
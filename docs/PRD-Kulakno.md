# PRD: Kulakno — Platform Group-Buying Bahan Baku & Kemasan UMKM

## Tujuan

Menyediakan platform *group-buying* bahan baku dan kemasan untuk pelaku UMKM kuliner (kafe, warung kopi, rumah makan, dan katering), sehingga pelaku usaha tetap memperoleh **harga grosir meskipun membeli dalam kuantitas kecil** apabila kuota pembelian kolektif mencapai **100%**.

## Pengguna & Hak Akses (3 Role)

| Pengguna | Kebutuhan & Hak Akses |
| --- | --- |
| **Pengunjung / UMKM** | Melihat katalog bahan baku, harga normal vs harga grosir, dan progres kuota menuju 100%; mengisi data usaha saat *checkout* dan masuk ke **Dashboard UMKM** tersendiri untuk memantau status kuota, riwayat PO, serta konfirmasi pesanan via WhatsApp. |
| **Supplier** | Mendaftar akun mitra supplier (menunggu verifikasi Admin), menginput dan mengelola katalog barang pasokan (spesifikasi, harga grosir, target kuota 100%, stok/kapasitas), memantau progres kuota barangnya, serta mengonfirmasi kesiapan stok saat PO diterbitkan Admin. |
| **Admin (Pengelola Kulakno)** | Masuk ke panel `/admin`, memverifikasi akun supplier dan kelayakan barang, memantau pencapaian kuota 100%, menerbitkan dan mengelola status Purchase Order (PO), mengatur kategori/banner/pengaturan toko, memoderasi ulasan, serta memantau log aktivitas dan laporan. |

## Aturan Bisnis & Kerahasiaan (Anti-Bypass)

1. **Mekanisme Harga Grosir Kuota 100%:** Setiap barang memiliki target kuota kolektif (`target_kuota`). Pembelian dalam kuantitas kecil tetap berhak atas harga grosir setelah akumulasi pesanan kolektif (`kuota_terkumpul`) mencapai 100%.
2. **Kerahasiaan Identitas Supplier:** Identitas asli supplier (nama toko/pabrik, merek dagang lokal, nomor kontak, dan alamat gudang) **dilarang ditampilkan** di halaman publik maupun di dashboard/invoice UMKM untuk mencegah transaksi langsung di luar platform (*bypass*). Semua barang ditampilkan atas nama **Kulakno** atau kode batch internal.
3. **Komunikasi & PO Terpusat:** Seluruh komunikasi pemesanan, konfirmasi pembayaran, jadwal distribusi, dan komplain dikoordinasikan melalui Admin Kulakno.
4. **Onboarding Akun UMKM saat Checkout:** Pengunjung dapat menelusuri katalog secara bebas tanpa login, lalu mengisi data UMKM dan membuat/menghubungkan akun saat melakukan *checkout* untuk mengakses **Dashboard UMKM**.
5. **Verifikasi Supplier:** Akun supplier yang mendaftar melalui form registrasi berstatus menunggu persetujuan Admin sebelum barangnya dapat ditayangkan di katalog publik.

## Ruang Lingkup

### 1. Wajib (Fondasi Katalog, Order & Keamanan Dasar)

| Fitur | User Story | Penyesuaian Domain Kulakno |
| --- | --- | --- |
| Katalog bahan baku dari database | US-01 | Menampilkan daftar bahan baku/kemasan, harga grosir, harga normal, dan indikator kuota 100% dari Supabase (server-side) |
| Halaman detail bahan baku | US-02 | Menampilkan spesifikasi, satuan, harga grosir, target & progres kuota, serta penanganan halaman tidak ditemukan |
| Pesan / konfirmasi via WhatsApp | US-03 | Mengirim rincian pesanan bahan baku & kuantitas ke nomor Admin Kulakno |
| Login & autentikasi multi-role | US-04 | Login berbasis Supabase Auth di server dengan pengalihan sesuai role (`admin`, `supplier`, `umkm`) |
| Ganti password pengguna | US-05 | Penggantian password akun dengan validasi minimal 8 karakter & konfirmasi di server |
| Proteksi halaman & mutasi server | US-06 | Proteksi rute `/admin`, `/dashboard/supplier`, dan `/dashboard/umkm` serta verifikasi role di setiap Server Action/API |

### 2. Core Operasional & Fitur Utama (Jalur Online & 3 Role)

| Fitur | User Story | Penyesuaian Domain Kulakno |
| --- | --- | --- |
| Daftar barang di dashboard kelola | US-07 | Menampilkan daftar barang & status kuota dari database (Admin melihat semua; Supplier melihat barang miliknya) |
| Tambah barang pasokan | US-08 | Form tambah bahan baku/kemasan lengkap dengan satuan, harga grosir, dan target kuota 100% |
| Ubah data barang | US-09 | Pembaruan data harga grosir, kuota, dan spesifikasi barang yang terproteksi role di server |
| Hapus barang | US-10 | Penghapusan barang dengan konfirmasi dan validasi kepemilikan/role di server |
| Filter kategori & pencarian | US-11 | Penyaringan berdasarkan kategori bahan baku/kemasan dan pencarian nama barang |
| Pilih kuantitas / varian kemasan | US-12 | Pemilihan jumlah unit/kemasan sebelum *checkout* atau pesan WhatsApp yang memperhitungkan kuota |
| Dukungan PWA (Installable App) | US-13 | Web manifest dan ikon di `public/icons` agar mudah dipasang di HP pelaku UMKM & supplier |
| Deskripsi barang otomatis dengan AI | US-14 | Pembuatan deskripsi spesifikasi bahan baku/kemasan via Gemini API di server tanpa membocorkan identitas supplier |

### 3. Lanjutan: Checkout UMKM, Registrasi Supplier, Manajemen PO & Analitik

| Kelompok Fitur | User Story | Cakupan Implementasi Kulakno |
| --- | --- | --- |
| **Eksplorasi & Konversi Katalog** | US-15 – US-20, US-23 – US-25, US-36 – US-37, US-48 – US-49 | Urutkan (termurah, terbaru, kuota hampir 100%), paginasi query, barang terkait, galeri foto produk bersih, status kuota/stok (Kuota 100% / Habis), harga coret normal vs grosir, salin/bagikan tautan, favorit lokal, mode gelap, terakhir dilihat, bandingkan 2 bahan baku, varian ukuran/kemasan, dan halaman per kategori `/kategori/[slug]`. |
| **Keranjang, Checkout UMKM & Dashboard UMKM** | US-21 | Keranjang kolektif, **form pengisian data UMKM saat checkout** (nama usaha, PIC, WA, alamat) sekaligus akses akun untuk login ke **Dashboard UMKM** (pantau progres kuota 100% dan status PO), serta opsi kirim ringkasan ke WhatsApp Admin. |
| **Profil Layanan, SEO & Reliabilitas** | US-22, US-26 – US-28 | Halaman `/tentang` (SOP *group-buying* & kontak Admin Kulakno), metadata SEO & Open Graph, `sitemap.xml`, `robots.txt`, serta halaman `not-found.jsx` dan `loading.jsx`. |
| **Upload Media, Kategori & Operasional Admin/Supplier** | US-29 – US-35, US-42 – US-47 | Upload foto barang ke Supabase Storage (server-side), ringkasan dashboard (total barang, kuota 100%, antrean PO), kelola kategori, aktif/nonaktif barang & moderasi tayang, pencarian & paginasi tabel kelola, validasi form di server, ekspor & impor CSV, banner promo *group-buying*, pengaturan identitas/WA Kulakno, pengelolaan akun/role (termasuk verifikasi pendaftaran Supplier & kelola PO), log aktivitas, dan urutan tampil produk. |
| **Ulasan, Pelacakan Minat & Asisten AI** | US-38 – US-41, US-50 | Ulasan & rating kualitas bahan baku oleh UMKM, moderasi ulasan oleh Admin, pencatatan klik pesan WhatsApp & laporan 5 barang paling diminati, serta asisten AI tanya jawab spesifikasi & aturan kuota per produk. |

## Di Luar Ruang Lingkup

- *Payment gateway* otomatis (pembayaran/pelunasan PO dikonfirmasi secara manual/administratif melalui alur PO dan Admin Kulakno).
- Transaksi langsung atau komunikasi langsung antara UMKM dan Supplier di luar sistem Kulakno.
- Pendaftaran akun Admin secara terbuka dari halaman publik.

## Kriteria Keberhasilan

- Aplikasi dapat diakses melalui tautan deployment Vercel dengan pemisahan hak akses **UMKM**, **Supplier**, dan **Admin** yang divalidasi di server.
- Pengunjung/UMKM dapat melihat progres kuota menuju **100%**, melakukan *checkout* dengan pengisian data usaha, dan memantau status PO di **Dashboard UMKM**.
- Supplier dapat mendaftar dan menginput barang pasokan, namun **nama, kontak, dan alamat supplier tidak pernah tampil atau bocor** ke sisi publik maupun UMKM.
- Admin dapat memverifikasi supplier, mengaktifkan barang, mengunci batch saat kuota mencapai **100%**, dan mengelola siklus status PO hingga selesai.
- Seluruh rahasia API (`SUPABASE_SECRET_KEY`, kunci Gemini API) hanya berjalan di sisi server dan tidak pernah terekspos ke browser.

## Batasan Teknis

- **Stack:** Next.js 16 (App Router), Tailwind CSS 4, Supabase (PostgreSQL, Auth, Storage), dan Vercel.
- **Keamanan & Akses Data:** Seluruh query sensitif, verifikasi role (`umkm`, `supplier`, `admin`), penyaringan kolom agar identitas supplier tidak bocor ke UMKM, serta pemanggilan Gemini API dijalankan eksklusif di server (Server Components, Server Actions, atau Route Handlers).
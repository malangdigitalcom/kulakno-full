# User Story — Kulakno

Setiap user story diberi nomor. Pakai nomor ini di prompt ("kerjakan US-01") dan di pesan commit (`US-01: ...`).

Setiap kriteria selesai diberi poin, dan jumlahnya sama dengan poin user story. User story dinyatakan selesai kalau semua kriterianya terpenuhi.

## Aturan Domain, Pembayaran & Keamanan Kulakno

- **Konsep Group-Buying:** Pembeli UMKM bisa memesan dalam kuantitas kecil dan tetap mendapatkan **harga grosir** apabila **kuota grup** barang mencapai **100%**.
- **Skema Pembayaran (DP + COD):** UMKM melakukan pembayaran uang muka (**DP**, dalam mode simulasi pembayaran non-gateway saat *checkout*) untuk mengunci slot menuju kuota 100% sehingga sisa slot berkurang, lalu melunasi sisa tagihan secara **COD / bayar di tempat saat serah terima barang**.
- **Alur Navigasi & Onboarding:** Halaman utama (`/`) adalah *landing page* publik dengan tombol pojok **Login** dan **Cek Kuota**. Pengunjung/UMKM tanpa login dapat memilih barang, mengisi data usaha & pembuatan/pengaktifan akun saat *checkout*, lalu diarahkan ke halaman **Login**. Di dalam **Dashboard UMKM**, pengguna tetap dapat mengakses katalog & kuota bahan baku selain memantau PO, kuota 100%, dan DP + COD.
- **3 Role Dunia Nyata:**
  1. **UMKM:** Pelaku usaha kuliner (kafe, warkop, resto, warung makan, katering) pembeli kolektif.
  2. **Supplier:** Mitra penyedia pasokan (distributor, agen grosir, atau produsen/home-industry bahan baku & kemasan).
  3. **Admin:** Koordinator operasional & PO Kulakno (memantau, mengatur izin upload/tayang tanpa menginput barang baru atas nama supplier, mengunci kuota 100%, mengelola PO & pelunasan COD).
- **Anti-Bypass & Kerahasiaan Supplier:** Nama asli, nama usaha/pabrik, merek dagang, kontak, dan alamat gudang supplier **dilarang ditampilkan** di halaman publik maupun di dashboard/halaman UMKM.
- **Keamanan Server:** Seluruh autentikasi, role, kepemilikan data, pengurangan slot simulasi DP, dan mutasi data divalidasi di sisi server.

## Cara penilaian

- **Lulus:** US-01 sampai US-06 selesai (semua kriteria terpenuhi).
- **Bonus:** US-07 sampai US-50 (dan tambahan di luar 50) dihitung setelah lulus, dikerjakan berurutan.
- **Poin:** US-01 sampai US-14 masing-masing 10 poin. US-15 sampai US-50+ bernilai 5, 10, atau 15 poin sesuai beban kerjanya.
- Selain user story, ada penilaian keamanan dan jurnal prompt (`PROMPTS.md`).

## Wajib

### US-01 Katalog dari database

Sebagai pengunjung atau pelaku UMKM, saya ingin melihat *landing page* katalog bahan baku dan kemasan *group-buying* beserta progres kuota menuju 100% dan sisa slot dalam satu halaman, dengan tombol Login dan Cek Kuota di pojok.

Bernilai 10 poin.

Kriteria selesai:

- Halaman `/` menampilkan produk dari tabel `produk` di Supabase (bukan `lib/data-contoh.js`), serta menyediakan tombol pojok untuk Login dan Cek Kuota. (3 poin)
- Data diambil di sisi server dan tidak membocorkan identitas asli supplier. (2 poin)
- Setiap kartu menampilkan foto, kategori, nama, satuan, harga (grosir/normal dalam format Rupiah), serta indikator kuota/progres menuju 100% dan sisa slot. (3 poin)
- Jika belum ada produk, halaman menampilkan pesan yang jelas. (2 poin)

### US-02 Detail produk

Sebagai pengunjung atau pelaku UMKM, saya ingin melihat detail satu bahan baku atau kemasan, termasuk rincian kuota 100%, sisa slot, dan harga grosirnya, supaya saya yakin sebelum memesan.

Bernilai 10 poin.

Kriteria selesai:

- Halaman `/produk/[id]` menampilkan foto, kategori, nama, satuan, harga grosir/normal, target & progres kuota 100%, sisa slot, serta deskripsi dari database tanpa membocorkan identitas supplier. (6 poin)
- Produk yang tidak ada menampilkan halaman "tidak ditemukan". (4 poin)

### US-03 Pesan via WhatsApp

Sebagai pengunjung atau pelaku UMKM, saya ingin menekan satu tombol untuk memesan atau mengonfirmasi bahan baku lewat WhatsApp ke Admin Kulakno, supaya saya tidak perlu mengetik ulang detail barang.

Bernilai 10 poin.

Kriteria selesai:

- Tombol "Pesan via WhatsApp" membuka WhatsApp ke nomor di `lib/toko.js` (atau pengaturan aktif Kulakno). (4 poin)
- Pesan sudah terisi otomatis dengan nama produk, jumlah/kuantitas, dan informasi harga/kuota grup. (4 poin)
- Berfungsi di HP dan di laptop. (2 poin)

### US-04 Login multi-role

Sebagai pengguna (UMKM, Supplier, atau Admin), saya ingin masuk dengan email dan password, supaya saya diarahkan ke dashboard sesuai role saya.

Bernilai 10 poin.

Kriteria selesai:

- Login memakai Supabase Auth, diproses di server, dan memverifikasi role pengguna (`umkm`, `supplier`, atau `admin`). (4 poin)
- Login berhasil mengarah ke dashboard sesuai role (`/umkm`, `/supplier`, atau `/admin`); login gagal menampilkan pesan yang jelas. (3 poin)
- Tombol "Keluar" mengakhiri sesi dan kembali ke halaman login. (3 poin)

### US-05 Ganti password

Sebagai pengguna yang sedang login, saya ingin mengganti password, supaya akun saya tetap aman.

Bernilai 10 poin.

Kriteria selesai:

- Form ganti password mengganti password pengguna yang sedang login. (4 poin)
- Password baru minimal 8 karakter dan harus sama dengan konfirmasinya. (3 poin)
- Menampilkan pesan berhasil atau pesan error yang jelas. (3 poin)

### US-06 Proteksi halaman dan mutasi berdasarkan role

Sebagai pengelola Kulakno, saya ingin halaman dashboard (`/admin`, `/supplier`, `/umkm`) dan aksi sensitif tertutup untuk pengguna yang tidak berhak, supaya data PO, kuota, DP + COD, dan rahasia supplier tetap aman.

Bernilai 10 poin.

Kriteria selesai:

- Membuka `/admin`, `/supplier`, atau `/umkm` tanpa login atau dengan role yang tidak sesuai akan dialihkan ke halaman login/ditolak. (5 poin)
- Setiap aksi yang mengubah data memeriksa sesi login, role, dan kepemilikan di server, serta mencegah kebocoran identitas supplier ke publik/UMKM. (5 poin)

## Bonus

### US-07 List Produk dan Kuota di Dashboard

Sebagai Supplier atau Admin, saya ingin daftar barang pada halaman kelola mengambil data dari database, supaya saya melihat status stok, sisa slot, kuota 100%, dan PO terkini.

Bernilai 10 poin.

Kriteria selesai:

- Daftar barang di halaman kelola diambil dari database, bukan data contoh, sesuai role (Supplier melihat miliknya; Admin memantau tanpa form input barang baru atas nama supplier). (10 poin)

### US-08 Tambah barang group-buying

Sebagai Supplier (atau pemegang hak tambah barang sesuai aturan Kulakno), saya ingin menambah barang bahan baku atau kemasan baru beserta target kuota 100% dan harga grosirnya.

Bernilai 10 poin.

Kriteria selesai:

- Form tambah barang menyimpan produk beserta data kuota/harga grosir ke database. (5 poin)
- Setelah menyimpan, halaman kembali ke daftar kelola terkait. (2 poin)
- Aksinya terlindungi login dan otorisasi role di server; tanpa login/izin ditolak oleh server. (3 poin)

### US-09 Ubah data barang dan kuota

Sebagai Supplier (atau pemegang hak ubah barang), saya ingin mengubah data barang, harga grosir, atau target kuota milik saya.

Bernilai 10 poin.

Kriteria selesai:

- Form ubah barang terisi data lama dari database. (4 poin)
- Perubahan tersimpan ke database. (3 poin)
- Aksinya terlindungi login dan otorisasi role/kepemilikan di server. (3 poin)

### US-10 Hapus barang

Sebagai Supplier (atau pemegang hak hapus barang), saya ingin menghapus barang yang sudah tidak dipakai.

Bernilai 10 poin.

Kriteria selesai:

- Tombol "Hapus" meminta konfirmasi. (4 poin)
- Produk terhapus dari database. (3 poin)
- Aksinya terlindungi login dan otorisasi role/kepemilikan di server. (3 poin)

### US-11 Filter kategori atau pencarian

Sebagai pengunjung atau UMKM, saya ingin menyaring bahan baku berdasarkan kategori atau mencari nama barang, supaya cepat menemukan kebutuhan usaha.

Bernilai 10 poin.

Kriteria selesai:

- Pengunjung/UMKM bisa menyaring produk per kategori atau mencari nama produk, dan hasilnya sesuai. (10 poin)

### US-12 Pilih kuantitas atau varian kemasan

Sebagai pengunjung atau UMKM, saya ingin memilih kuantitas atau varian kemasan sebelum memesan, dan pilihan itu ikut tertulis di pesan WhatsApp serta perhitungan pesanan.

Bernilai 10 poin.

Kriteria selesai:

- Pengunjung/UMKM bisa memilih kuantitas atau varian kemasan sebelum memesan. (5 poin)
- Pilihan kuantitas dan varian ikut tertulis di pesan WhatsApp. (5 poin)

### US-13 PWA

Sebagai pengunjung, UMKM, atau Supplier, saya ingin memasang katalog Kulakno di layar HP seperti aplikasi. Ikon tersedia di `public/icons`.

Bernilai 10 poin.

Kriteria selesai:

- Ada web app manifest yang ditautkan di halaman. (4 poin)
- Ikon tersedia di `public/icons` dan dirujuk di manifest. (3 poin)
- Katalog bisa di-install ke layar utama HP. (3 poin)

### US-14 Deskripsi barang dibuat AI

Sebagai Supplier, saya ingin membuat deskripsi spesifikasi bahan baku/kemasan secara otomatis dengan AI (Gemini API) dari nama, kategori, dan keunggulan grosir, tanpa menuliskan identitas asli supplier.

Bernilai 10 poin.

Kriteria selesai:

- Pengguna berwenang bisa membuat deskripsi otomatis dari nama dan kategori produk. (4 poin)
- Gemini API dipanggil dari server, kunci tidak ada di browser. (3 poin)
- Hasilnya mengisi kolom deskripsi sebelum produk disimpan. (3 poin)

Catatan: bonus US-08, US-09, dan US-10 hanya dihitung jika aksinya terlindungi login dan otorisasi di server.

## Bonus lanjutan

### US-15 Urutkan produk

Sebagai pengunjung atau UMKM, saya ingin mengurutkan produk, supaya cepat menemukan yang termurah, terbaru, atau kuotanya paling dekat dengan 100%.

Bernilai 5 poin.

Kriteria selesai:

- Ada pilihan urutan (termurah, termahal, terbaru, atau progres kuota). (3 poin)
- Urutan diterapkan saat mengambil data (query), bukan hanya di tampilan. (2 poin)

### US-16 Paginasi atau muat lebih banyak

Sebagai pengunjung atau UMKM, saya ingin daftar produk tidak terlalu panjang, supaya halaman cepat dibuka.

Bernilai 10 poin.

Kriteria selesai:

- Daftar produk dipecah per halaman atau ada tombol "muat lebih banyak". (4 poin)
- Pembatasan jumlah dilakukan di query database, bukan hanya disembunyikan. (3 poin)
- Navigasi antar halaman berfungsi dan jumlah halaman benar. (3 poin)

### US-17 Produk terkait di halaman detail

Sebagai pengunjung atau UMKM, saya ingin melihat bahan baku atau kemasan lain yang sejenis, supaya saya punya alternatif pilihan.

Bernilai 5 poin.

Kriteria selesai:

- Halaman detail menampilkan beberapa produk lain dari kategori yang sama. (3 poin)
- Produk yang sedang dibuka tidak ikut ditampilkan, dan data diambil dari database. (2 poin)

### US-18 Galeri beberapa foto produk

Sebagai pengunjung atau UMKM, saya ingin melihat beberapa foto satu bahan baku/kemasan, supaya saya tahu bentuk dan spesifikasinya dari berbagai sisi tanpa melihat identitas supplier.

Bernilai 10 poin.

Kriteria selesai:

- Satu produk bisa punya lebih dari satu foto. (4 poin)
- Halaman detail menampilkan galeri dengan foto utama dan gambar kecil. (3 poin)
- Pengunjung bisa berganti foto, dan produk dengan satu foto tetap tampil normal. (3 poin)

### US-19 Status stok dan kuota

Sebagai pengunjung atau UMKM, saya ingin tahu status ketersediaan, sisa slot, dan kuota grup barang, supaya saya tidak memesan barang yang habis atau sudah ditutup.

Bernilai 5 poin.

Kriteria selesai:

- Produk punya status atau jumlah stok/kuota di database. (2 poin)
- Barang yang habis atau slot/kuotanya tidak tersedia diberi penanda jelas dan tombol pesan/checkout disesuaikan. (3 poin)

### US-20 Harga coret (normal vs grosir) dan badge kuota

Sebagai pengunjung atau UMKM, saya ingin melihat perbandingan harga normal vs harga grosir serta label status kuota/promo, supaya saya tahu keuntungan *group-buying* saat kuota 100%.

Bernilai 5 poin.

Kriteria selesai:

- Harga normal dapat tampil dicoret berdampingan dengan harga grosir di kartu dan halaman detail. (3 poin)
- Badge status ("Kuota 100%", "Hampir Penuh", "Baru", atau "Terlaris") tampil berdasarkan data produk. (2 poin)

### US-21 Keranjang, checkout DP + COD & dashboard UMKM

Sebagai pelaku UMKM, saya ingin memasukkan beberapa barang ke keranjang, mengisi data usaha & pembuatan/pengaktifan akun saat *checkout* (lalu diarahkan ke login), melakukan simulasi pembayaran **DP** untuk mengurangi sisa slot kuota 100%, melunasi sisa **COD** saat serah terima, memantau pesanan di **Dashboard UMKM** (yang juga memuat akses katalog & kuota bahan baku), serta mengirim ringkasan via WhatsApp.

Bernilai 15 poin.

Kriteria selesai:

- Tombol "Tambah ke keranjang" berfungsi, keranjang mengubah kuantitas/menghapus item, serta menghitung total harga grosir, nominal **DP**, dan sisa **COD** dengan benar. (4 poin)
- Isi keranjang bertahan saat pindah halaman; *checkout* meminta data UMKM & pembuatan/pengaktifan akun lalu mengarahkan ke halaman login, dan simulasi bayar **DP** di server mengurangi sisa slot/memperbarui kuota menuju 100%. (4 poin)
- Dashboard UMKM (`/umkm`) menampilkan daftar PO/pesanan milik UMKM tersebut, progres kuota 100%, status PO, status **DP**, sisa **COD**, serta tetap menyediakan akses katalog & kuota bahan baku tanpa membocorkan identitas supplier. (4 poin)
- Tersedia aksi mengirim ringkasan pesanan ke WhatsApp nomor tujuan Kulakno. (3 poin)

### US-22 Halaman Tentang, SOP Group-Buying, DP + COD dan kontak

Sebagai pengunjung atau UMKM, saya ingin memahami aturan *group-buying* kuota 100%, skema pembayaran **DP + COD**, alur PO, dan kontak resmi Kulakno.

Bernilai 5 poin.

Kriteria selesai:

- Halaman `/tentang` berisi profil Kulakno, mekanisme kuota 100% & harga grosir, skema **DP + COD**, area/alamat, dan kontak resmi. (3 poin)
- Halaman tertaut dari navigasi atau footer. (2 poin)

### US-23 Bagikan atau salin link produk

Sebagai pengunjung atau UMKM, saya ingin membagikan tautan barang ke rekan usaha, supaya bisa ikut memenuhi kuota grup 100%.

Bernilai 5 poin.

Kriteria selesai:

- Halaman detail punya tombol bagikan atau salin link (Web Share API atau clipboard). (3 poin)
- Ada umpan balik setelah ditekan, misalnya "Link tersalin". (2 poin)

### US-24 Favorit tersimpan di browser

Sebagai pengunjung atau UMKM, saya ingin menandai bahan baku favorit, supaya mudah menemukannya lagi.

Bernilai 10 poin.

Kriteria selesai:

- Ada tombol favorit di kartu atau halaman detail. (4 poin)
- Favorit tersimpan di browser dan bertahan setelah halaman dimuat ulang. (3 poin)
- Ada tampilan yang hanya berisi produk favorit. (3 poin)

### US-25 Mode gelap

Sebagai pengunjung, UMKM, atau Supplier, saya ingin memilih tampilan gelap, supaya nyaman dilihat saat bekerja malam hari.

Bernilai 10 poin.

Kriteria selesai:

- Ada tombol untuk berpindah antara mode terang dan gelap. (4 poin)
- Pilihan diingat setelah halaman dimuat ulang. (3 poin)
- Semua teks tetap terbaca di kedua mode. (3 poin)

### US-26 Metadata SEO dan Open Graph

Sebagai pengelola Kulakno, saya ingin tautan barang tampil rapi saat dibagikan, supaya menarik lebih banyak UMKM bergabung ke kuota grup.

Bernilai 5 poin.

Kriteria selesai:

- Halaman detail memakai `generateMetadata` untuk judul dan deskripsi yang sesuai produk. (3 poin)
- Open Graph memuat nama dan foto produk. (2 poin)

### US-27 sitemap.xml dan robots.txt

Sebagai pengelola Kulakno, saya ingin mesin pencari menemukan halaman katalog dan produk, supaya lebih mudah ditemukan.

Bernilai 5 poin.

Kriteria selesai:

- `sitemap.xml` dibuat dari database dan memuat halaman produk. (3 poin)
- `robots.txt` valid dan menunjuk ke sitemap. (2 poin)

### US-28 Halaman 404 dan loading kustom

Sebagai pengunjung atau pengguna dashboard, saya ingin pesan yang ramah saat halaman tidak ada atau sedang dimuat.

Bernilai 5 poin.

Kriteria selesai:

- Ada `not-found.jsx` kustom dengan tautan kembali ke beranda. (3 poin)
- Ada `loading.jsx` atau skeleton di halaman yang mengambil data. (2 poin)

### US-29 Upload foto ke Supabase Storage

Sebagai Supplier (atau pengguna berwenang), saya ingin mengunggah foto barang dari perangkat, supaya tidak perlu mengisi tautan foto manual.

Bernilai 15 poin.

Kriteria selesai:

- Form barang punya input file foto. (4 poin)
- File diunggah ke Supabase Storage dari server, kunci tidak ada di browser. (4 poin)
- URL foto tersimpan di produk dan foto tampil di katalog. (4 poin)
- Tipe file (gambar) dan ukuran maksimal divalidasi dengan pesan error yang jelas. (3 poin)

### US-30 Dashboard ringkasan operasional

Sebagai Admin, saya ingin melihat ringkasan operasional Kulakno, supaya saya tahu kondisi katalog, sisa slot, kuota 100%, DP/COD, dan PO sekilas.

Bernilai 10 poin.

Kriteria selesai:

- `/admin` menampilkan jumlah produk dan metrik penting dari database. (4 poin)
- Menampilkan jumlah produk per kategori. (3 poin)
- Hanya bisa dibuka setelah login sebagai admin. (3 poin)

### US-31 Kelola kategori

Sebagai Admin, saya ingin mengatur daftar kategori bahan baku dan kemasan, supaya produk terkelompok rapi.

Bernilai 15 poin.

Kriteria selesai:

- Admin bisa menambah kategori. (4 poin)
- Admin bisa mengubah nama kategori. (3 poin)
- Admin bisa menghapus kategori, dan kategori yang masih dipakai produk ditolak atau ditangani dengan jelas. (4 poin)
- Daftar kategori di form produk berasal dari data ini, dan semua aksi memeriksa login & role di server. (4 poin)

### US-32 Kontrol izin upload/tayang atau aktif/nonaktifkan produk

Sebagai Admin, saya ingin memantau dan mengatur izin upload/tayang barang (aktif/nonaktif) tanpa menginput barang baru atas nama supplier, supaya hanya barang yang diizinkan dan siap kuota yang tampil di katalog.

Bernilai 10 poin.

Kriteria selesai:

- Ada kontrol izin upload/tayang atau tombol aktif/nonaktif untuk produk di halaman admin (tanpa form input barang baru supplier). (4 poin)
- Produk nonaktif atau belum diizinkan tayang tidak muncul di katalog publik, dan halaman detailnya menampilkan "tidak ditemukan". (3 poin)
- Aksinya memeriksa login & role di server. (3 poin)

### US-33 Cari dan paginasi di list kelola

Sebagai Admin atau Supplier, saya ingin mencari barang di daftar kelola, supaya cepat menemukan barang tertentu.

Bernilai 10 poin.

Kriteria selesai:

- Ada kolom cari yang menyaring lewat query database. (4 poin)
- Daftar produk dipaginasi. (3 poin)
- Kata kunci dan nomor halaman tersimpan di URL, jadi tetap ada setelah dimuat ulang. (3 poin)

### US-34 Validasi form di server

Sebagai Supplier (atau pengguna berwenang), saya ingin form menolak data yang salah, supaya katalog dan kuota tidak berisi data rusak.

Bernilai 10 poin.

Kriteria selesai:

- Server memvalidasi input: nama wajib, harga/kuota/slot angka positif. (4 poin)
- Pesan error tampil per field di bawah input yang salah. (3 poin)
- Nilai yang sudah diisi tidak hilang saat terjadi error. (3 poin)

### US-35 Ekspor data produk & PO ke CSV

Sebagai Admin, saya ingin mengunduh daftar produk/PO (termasuk status kuota dan DP/COD) dalam format CSV, supaya bisa dibuka di spreadsheet.

Bernilai 10 poin.

Kriteria selesai:

- Ada tombol "Ekspor CSV" yang mengunduh data dari server. (4 poin)
- CSV dibuat di server, kolom dan header jelas, dan karakter khusus (koma, kutip) aman. (3 poin)
- Endpoint memeriksa login & role admin: tanpa izin ditolak. (3 poin)

### US-36 Terakhir dilihat

Sebagai pengunjung atau UMKM, saya ingin melihat barang yang baru saya buka, supaya mudah kembali ke sana.

Bernilai 5 poin.

Kriteria selesai:

- Produk yang dibuka tersimpan di browser dengan batas jumlah tertentu. (3 poin)
- Bagian "Terakhir dilihat" tampil di beranda dan tidak muncul bila masih kosong. (2 poin)

### US-37 Bandingkan 2 produk

Sebagai pengunjung atau UMKM, saya ingin membandingkan dua bahan baku/kemasan, supaya saya bisa memilih yang paling sesuai dengan kebutuhan, harga grosir, dan kuotanya.

Bernilai 15 poin.

Kriteria selesai:

- Pengunjung/UMKM bisa memilih dua produk untuk dibandingkan. (4 poin)
- Halaman perbandingan menampilkan kedua produk berdampingan: foto, kategori, harga grosir/normal, kuota, dan deskripsi. (4 poin)
- Memilih lebih dari dua ditolak dengan pesan atau menggantikan pilihan lama. (4 poin)
- Produk yang tidak ada ditangani dengan jelas, misalnya halaman "tidak ditemukan". (3 poin)

### US-38 Ulasan dan rating

Sebagai UMKM, saya ingin memberi ulasan dan rating kualitas barang setelah transaksi/PO, supaya pembeli lain terbantu.

Bernilai 15 poin.

Kriteria selesai:

- Form ulasan (nama, rating 1 sampai 5, komentar) tampil di halaman detail. (4 poin)
- Ulasan disimpan ke database lewat Server Action dengan validasi di server. (4 poin)
- Daftar ulasan dan rata-rata rating tampil di halaman detail tanpa mengekspos identitas supplier. (4 poin)
- Ada perlindungan spam dasar: batas panjang dan honeypot atau batas kiriman. (3 poin)

### US-39 Moderasi ulasan di admin

Sebagai Admin, saya ingin mengelola ulasan, supaya ulasan yang tidak pantas atau melanggar aturan tidak tampil.

Bernilai 10 poin.

Kriteria selesai:

- Ada halaman admin yang menampilkan semua ulasan. (4 poin)
- Admin bisa menyembunyikan atau menghapus ulasan, dengan login & role diperiksa di server. (3 poin)
- Ulasan yang disembunyikan tidak tampil di halaman publik dan tidak dihitung di rata-rata rating. (3 poin)

### US-40 Catat klik pesan WhatsApp

Sebagai pengelola Kulakno, saya ingin tahu barang mana yang sering diklik untuk pesan WhatsApp, supaya saya bisa memantau minat pesanan dan stok.

Bernilai 10 poin.

Kriteria selesai:

- Klik tombol pesan WhatsApp tercatat di tabel database (produk dan waktu). (4 poin)
- Pencatatan lewat Server Action atau route handler dan tidak menghambat pembukaan WhatsApp. (3 poin)
- Tidak menyimpan data pribadi pengunjung. (3 poin)

### US-41 Produk paling diminati di dashboard

Sebagai Admin, saya ingin melihat barang yang paling sering diklik pesannya, supaya saya tahu produk unggulan *group-buying*.

Bernilai 10 poin.

Kriteria selesai:

- Dashboard menampilkan 5 produk dengan klik pesan terbanyak. (4 poin)
- Angkanya dihitung dari tabel pencatatan klik di database. (3 poin)
- Jika belum ada data, tampil pesan yang jelas. (3 poin)

### US-42 Banner promo di beranda

Sebagai Admin, saya ingin memasang banner promo atau info kuota *group-buying*, supaya pengunjung dan UMKM tahu penawaran aktif.

Bernilai 10 poin.

Kriteria selesai:

- Admin bisa membuat dan mengubah banner (judul, teks, gambar, tautan), dengan login & role diperiksa di server. (4 poin)
- Beranda menampilkan banner aktif dari database. (3 poin)
- Banner bisa dinonaktifkan, dan banner nonaktif tidak tampil. (3 poin)

### US-43 Pengaturan Kulakno dari admin

Sebagai Admin, saya ingin mengubah data Kulakno (nama, nomor WhatsApp, jam operasional, area/alamat) tanpa mengedit kode, supaya mudah diperbarui.

Bernilai 15 poin.

Kriteria selesai:

- Halaman admin mengubah nama, nomor WhatsApp, jam operasional, dan alamat, tersimpan di database. (4 poin)
- Tombol pesan WhatsApp memakai nomor dari pengaturan ini, dengan `lib/toko.js` sebagai cadangan. (4 poin)
- Halaman publik (header, footer, tentang) memakai nama dan jam operasional dari database. (4 poin)
- Nomor WhatsApp divalidasi, dan aksinya memeriksa login & role di server. (3 poin)

### US-44 Kelola akun, pendaftaran supplier & role

Sebagai Admin, saya ingin mengelola pendaftaran supplier dan akun pengguna/role, supaya akses sistem dan kemitraan terkontrol aman.

Bernilai 15 poin.

Kriteria selesai:

- Admin bisa menambah/memverifikasi akun (termasuk menyetujui pendaftaran supplier atau menambah admin baru) dan melihat daftar pengguna/role di halaman admin. (4 poin)
- Daftar pengguna/role tampil di halaman admin. (4 poin)
- Admin bisa menonaktifkan atau mengubah status akun lain, tapi tidak mengunci akunnya sendiri secara tidak sengaja. (4 poin)
- Semua aksi diperiksa login & role-nya di server. (3 poin)

### US-45 Log aktivitas, kelola PO & pelunasan COD

Sebagai Admin, saya ingin melihat log aktivitas serta mengelola status PO grup dan pelunasan **COD** saat serah terima (ketika kuota mencapai 100%), supaya seluruh proses PO dan pembayaran terlacak dengan jelas.

Bernilai 10 poin.

Kriteria selesai:

- Perubahan data barang, slot/kuota, status PO, dan pelunasan **COD** mencatat log: siapa, aksi, dan kapan (serta PO yang kuotanya 100% dapat diproses/diperbarui statusnya oleh Admin). (4 poin)
- Halaman admin menampilkan riwayat/log terbaru, kontrol status PO, dan status pelunasan COD. (3 poin)
- Tanpa login & hak admin, halaman dan aksi tidak bisa diakses. (3 poin)

### US-46 Impor produk dari CSV

Sebagai Supplier (atau pengguna berwenang sesuai aturan role), saya ingin memasukkan banyak barang sekaligus lewat CSV, supaya tidak mengetik satu per satu.

Bernilai 15 poin.

Kriteria selesai:

- Ada form unggah CSV dengan pemeriksaan login & role di server. (4 poin)
- Setiap baris divalidasi (kolom wajib, harga/kuota/slot angka), dan baris yang salah dilaporkan beserta nomor barisnya. (4 poin)
- Baris yang valid disimpan sekaligus ke database. (4 poin)
- Ringkasan hasil (berhasil dan gagal) ditampilkan. (3 poin)

### US-47 Atur urutan tampil produk

Sebagai Admin, saya ingin mengatur urutan tampil produk, supaya barang *group-buying* prioritas atau kuota unggulan tampil lebih dulu.

Bernilai 10 poin.

Kriteria selesai:

- Produk punya kolom urutan di database. (4 poin)
- Admin bisa menaikkan dan menurunkan urutan produk. (3 poin)
- Katalog publik mengikuti urutan tersebut. (3 poin)

### US-48 Varian harga per ukuran atau kemasan

Sebagai pengunjung atau UMKM, saya ingin memilih ukuran atau kemasan dengan harga yang sesuai, supaya saya memesan ukuran yang tepat.

Bernilai 15 poin.

Kriteria selesai:

- Ada tabel varian di database (produk, nama varian, harga). (4 poin)
- Supplier/pengguna berwenang bisa mengelola varian per produk. (4 poin)
- Halaman detail menampilkan pilihan varian, dan harga berubah sesuai pilihan. (4 poin)
- Pesan WhatsApp memuat varian dan harga yang dipilih. (3 poin)

### US-49 Halaman per kategori

Sebagai pengunjung atau UMKM, saya ingin membuka halaman khusus satu kategori bahan baku/kemasan, supaya bisa dibagikan dan mudah ditemukan.

Bernilai 10 poin.

Kriteria selesai:

- Halaman `/kategori/[slug]` menampilkan produk kategori itu dari database tanpa membocorkan identitas supplier. (4 poin)
- Kategori yang tidak ada menampilkan "tidak ditemukan". (3 poin)
- Nama kategori di kartu atau halaman detail tertaut ke halaman tersebut. (3 poin)

### US-50 Asisten AI tanya jawab produk, kuota & DP + COD

Sebagai pengunjung atau UMKM, saya ingin bertanya tentang spesifikasi barang, aturan kuota 100%, dan skema **DP + COD** langsung di halaman detail, supaya saya mendapat jawaban cepat.

Bernilai 15 poin.

Kriteria selesai:

- Ada kotak tanya di halaman detail produk. (4 poin)
- Jawaban dari LLM dipanggil dari server, kunci tidak ada di browser, jawabannya hanya berdasar data produk/kuota/aturan, dan tidak membocorkan identitas supplier. (4 poin)
- Panjang pertanyaan dibatasi, dan error atau timeout ditangani dengan pesan yang jelas. (4 poin)
- Ada pembatasan kiriman dasar agar tidak disalahgunakan. (3 poin)

## Tambahan di Luar US-50

### US-51 Pendaftaran & Dashboard Supplier

Sebagai mitra penyedia pasokan (Supplier), saya ingin mendaftar dan mengakses Dashboard Supplier (`/supplier`) yang terproteksi login & role untuk mengelola barang/kuota/stok milik sendiri dan memantau PO.

Bernilai 10 poin.

Kriteria selesai:

- Tersedia alur daftar & Dashboard Supplier (`/supplier`) terproteksi login & role di server. (4 poin)
- Supplier dapat mengelola barang, harga grosir, target kuota 100%, dan stok miliknya sendiri serta memantau PO terkait. (3 poin)
- Identitas asli supplier tidak ditampilkan di halaman publik maupun UMKM. (3 poin)

### US-52 Kontrol izin upload/tayang barang oleh Admin

Sebagai Admin, saya ingin memantau seluruh barang/kuota/PO dan mengatur izin upload/tayang barang tanpa menginput barang baru atas nama supplier.

Bernilai 10 poin.

Kriteria selesai:

- Admin dapat memantau barang & mengatur izin upload/tayang barang, tanpa form/aksi menginput barang baru atas nama supplier. (5 poin)
- Aksi dicek login & role admin di server, serta barang yang belum diizinkan/nonaktif tidak tampil di katalog publik. (5 poin)

### US-53 Simulasi pembayaran DP mengurangi slot & pelunasan COD serah terima

Sebagai pelaku UMKM dan Admin, saya ingin simulasi pembayaran **DP** mengurangi sisa slot/memperbarui kuota 100% di server dan pelunasan **COD** dicatat saat serah terima barang.

Bernilai 10 poin.

Kriteria selesai:

- Simulasi bayar DP di server mengurangi sisa slot/memperbarui progres kuota 100% dan mencatat status DP + sisa COD. (5 poin)
- Admin dapat memperbarui pelunasan COD saat serah terima barang dengan validasi di server. (5 poin)# User Story — Kulakno

Setiap user story diberi nomor. Pakai nomor ini di prompt ("kerjakan US-01") dan di pesan commit (`US-01: ...`).

Setiap kriteria selesai diberi poin, dan jumlahnya sama dengan poin user story. User story dinyatakan selesai kalau semua kriterianya terpenuhi.

## Aturan Domain, Pembayaran & Keamanan Kulakno

- **Konsep Group-Buying:** Pembeli UMKM bisa memesan dalam kuantitas kecil dan tetap mendapatkan **harga grosir** apabila **kuota grup** barang mencapai **100%**.
- **Skema Pembayaran (DP + COD):** UMKM melakukan pembayaran uang muka (**DP**, dalam mode simulasi pembayaran non-gateway saat *checkout*) untuk mengunci slot menuju kuota 100% sehingga sisa slot berkurang, lalu melunasi sisa tagihan secara **COD / bayar di tempat saat serah terima barang**.
- **Alur Navigasi & Onboarding:** Halaman utama (`/`) adalah *landing page* publik dengan tombol pojok **Login** dan **Cek Kuota**. Pengunjung/UMKM tanpa login dapat memilih barang, mengisi data usaha & pembuatan/pengaktifan akun saat *checkout*, lalu diarahkan ke halaman **Login**. Di dalam **Dashboard UMKM**, pengguna tetap dapat mengakses katalog & kuota bahan baku selain memantau PO, kuota 100%, dan DP + COD.
- **3 Role Dunia Nyata:**
  1. **UMKM:** Pelaku usaha kuliner (kafe, warkop, resto, warung makan, katering) pembeli kolektif.
  2. **Supplier:** Mitra penyedia pasokan (distributor, agen grosir, atau produsen/home-industry bahan baku & kemasan).
  3. **Admin:** Koordinator operasional & PO Kulakno (memantau, mengatur izin upload/tayang tanpa menginput barang baru atas nama supplier, mengunci kuota 100%, mengelola PO & pelunasan COD).
- **Anti-Bypass & Kerahasiaan Supplier:** Nama asli, nama usaha/pabrik, merek dagang, kontak, dan alamat gudang supplier **dilarang ditampilkan** di halaman publik maupun di dashboard/halaman UMKM.
- **Keamanan Server:** Seluruh autentikasi, role, kepemilikan data, pengurangan slot simulasi DP, dan mutasi data divalidasi di sisi server.

## Cara penilaian

- **Lulus:** US-01 sampai US-06 selesai (semua kriteria terpenuhi).
- **Bonus:** US-07 sampai US-50 (dan tambahan di luar 50) dihitung setelah lulus, dikerjakan berurutan.
- **Poin:** US-01 sampai US-14 masing-masing 10 poin. US-15 sampai US-50+ bernilai 5, 10, atau 15 poin sesuai beban kerjanya.
- Selain user story, ada penilaian keamanan dan jurnal prompt (`PROMPTS.md`).

## Wajib

### US-01 Katalog dari database

Sebagai pengunjung atau pelaku UMKM, saya ingin melihat *landing page* katalog bahan baku dan kemasan *group-buying* beserta progres kuota menuju 100% dan sisa slot dalam satu halaman, dengan tombol Login dan Cek Kuota di pojok.

Bernilai 10 poin.

Kriteria selesai:

- Halaman `/` menampilkan produk dari tabel `produk` di Supabase (bukan `lib/data-contoh.js`), serta menyediakan tombol pojok untuk Login dan Cek Kuota. (3 poin)
- Data diambil di sisi server dan tidak membocorkan identitas asli supplier. (2 poin)
- Setiap kartu menampilkan foto, kategori, nama, satuan, harga (grosir/normal dalam format Rupiah), serta indikator kuota/progres menuju 100% dan sisa slot. (3 poin)
- Jika belum ada produk, halaman menampilkan pesan yang jelas. (2 poin)

### US-02 Detail produk

Sebagai pengunjung atau pelaku UMKM, saya ingin melihat detail satu bahan baku atau kemasan, termasuk rincian kuota 100%, sisa slot, dan harga grosirnya, supaya saya yakin sebelum memesan.

Bernilai 10 poin.

Kriteria selesai:

- Halaman `/produk/[id]` menampilkan foto, kategori, nama, satuan, harga grosir/normal, target & progres kuota 100%, sisa slot, serta deskripsi dari database tanpa membocorkan identitas supplier. (6 poin)
- Produk yang tidak ada menampilkan halaman "tidak ditemukan". (4 poin)

### US-03 Pesan via WhatsApp

Sebagai pengunjung atau pelaku UMKM, saya ingin menekan satu tombol untuk memesan atau mengonfirmasi bahan baku lewat WhatsApp ke Admin Kulakno, supaya saya tidak perlu mengetik ulang detail barang.

Bernilai 10 poin.

Kriteria selesai:

- Tombol "Pesan via WhatsApp" membuka WhatsApp ke nomor di `lib/toko.js` (atau pengaturan aktif Kulakno). (4 poin)
- Pesan sudah terisi otomatis dengan nama produk, jumlah/kuantitas, dan informasi harga/kuota grup. (4 poin)
- Berfungsi di HP dan di laptop. (2 poin)

### US-04 Login multi-role

Sebagai pengguna (UMKM, Supplier, atau Admin), saya ingin masuk dengan email dan password, supaya saya diarahkan ke dashboard sesuai role saya.

Bernilai 10 poin.

Kriteria selesai:

- Login memakai Supabase Auth, diproses di server, dan memverifikasi role pengguna (`umkm`, `supplier`, atau `admin`). (4 poin)
- Login berhasil mengarah ke dashboard sesuai role (`/umkm`, `/supplier`, atau `/admin`); login gagal menampilkan pesan yang jelas. (3 poin)
- Tombol "Keluar" mengakhiri sesi dan kembali ke halaman login. (3 poin)

### US-05 Ganti password

Sebagai pengguna yang sedang login, saya ingin mengganti password, supaya akun saya tetap aman.

Bernilai 10 poin.

Kriteria selesai:

- Form ganti password mengganti password pengguna yang sedang login. (4 poin)
- Password baru minimal 8 karakter dan harus sama dengan konfirmasinya. (3 poin)
- Menampilkan pesan berhasil atau pesan error yang jelas. (3 poin)

### US-06 Proteksi halaman dan mutasi berdasarkan role

Sebagai pengelola Kulakno, saya ingin halaman dashboard (`/admin`, `/supplier`, `/umkm`) dan aksi sensitif tertutup untuk pengguna yang tidak berhak, supaya data PO, kuota, DP + COD, dan rahasia supplier tetap aman.

Bernilai 10 poin.

Kriteria selesai:

- Membuka `/admin`, `/supplier`, atau `/umkm` tanpa login atau dengan role yang tidak sesuai akan dialihkan ke halaman login/ditolak. (5 poin)
- Setiap aksi yang mengubah data memeriksa sesi login, role, dan kepemilikan di server, serta mencegah kebocoran identitas supplier ke publik/UMKM. (5 poin)

## Bonus

### US-07 List Produk dan Kuota di Dashboard

Sebagai Supplier atau Admin, saya ingin daftar barang pada halaman kelola mengambil data dari database, supaya saya melihat status stok, sisa slot, kuota 100%, dan PO terkini.

Bernilai 10 poin.

Kriteria selesai:

- Daftar barang di halaman kelola diambil dari database, bukan data contoh, sesuai role (Supplier melihat miliknya; Admin memantau tanpa form input barang baru atas nama supplier). (10 poin)

### US-08 Tambah barang group-buying

Sebagai Supplier (atau pemegang hak tambah barang sesuai aturan Kulakno), saya ingin menambah barang bahan baku atau kemasan baru beserta target kuota 100% dan harga grosirnya.

Bernilai 10 poin.

Kriteria selesai:

- Form tambah barang menyimpan produk beserta data kuota/harga grosir ke database. (5 poin)
- Setelah menyimpan, halaman kembali ke daftar kelola terkait. (2 poin)
- Aksinya terlindungi login dan otorisasi role di server; tanpa login/izin ditolak oleh server. (3 poin)

### US-09 Ubah data barang dan kuota

Sebagai Supplier (atau pemegang hak ubah barang), saya ingin mengubah data barang, harga grosir, atau target kuota milik saya.

Bernilai 10 poin.

Kriteria selesai:

- Form ubah barang terisi data lama dari database. (4 poin)
- Perubahan tersimpan ke database. (3 poin)
- Aksinya terlindungi login dan otorisasi role/kepemilikan di server. (3 poin)

### US-10 Hapus barang

Sebagai Supplier (atau pemegang hak hapus barang), saya ingin menghapus barang yang sudah tidak dipakai.

Bernilai 10 poin.

Kriteria selesai:

- Tombol "Hapus" meminta konfirmasi. (4 poin)
- Produk terhapus dari database. (3 poin)
- Aksinya terlindungi login dan otorisasi role/kepemilikan di server. (3 poin)

### US-11 Filter kategori atau pencarian

Sebagai pengunjung atau UMKM, saya ingin menyaring bahan baku berdasarkan kategori atau mencari nama barang, supaya cepat menemukan kebutuhan usaha.

Bernilai 10 poin.

Kriteria selesai:

- Pengunjung/UMKM bisa menyaring produk per kategori atau mencari nama produk, dan hasilnya sesuai. (10 poin)

### US-12 Pilih kuantitas atau varian kemasan

Sebagai pengunjung atau UMKM, saya ingin memilih kuantitas atau varian kemasan sebelum memesan, dan pilihan itu ikut tertulis di pesan WhatsApp serta perhitungan pesanan.

Bernilai 10 poin.

Kriteria selesai:

- Pengunjung/UMKM bisa memilih kuantitas atau varian kemasan sebelum memesan. (5 poin)
- Pilihan kuantitas dan varian ikut tertulis di pesan WhatsApp. (5 poin)

### US-13 PWA

Sebagai pengunjung, UMKM, atau Supplier, saya ingin memasang katalog Kulakno di layar HP seperti aplikasi. Ikon tersedia di `public/icons`.

Bernilai 10 poin.

Kriteria selesai:

- Ada web app manifest yang ditautkan di halaman. (4 poin)
- Ikon tersedia di `public/icons` dan dirujuk di manifest. (3 poin)
- Katalog bisa di-install ke layar utama HP. (3 poin)

### US-14 Deskripsi barang dibuat AI

Sebagai Supplier, saya ingin membuat deskripsi spesifikasi bahan baku/kemasan secara otomatis dengan AI (Gemini API) dari nama, kategori, dan keunggulan grosir, tanpa menuliskan identitas asli supplier.

Bernilai 10 poin.

Kriteria selesai:

- Pengguna berwenang bisa membuat deskripsi otomatis dari nama dan kategori produk. (4 poin)
- Gemini API dipanggil dari server, kunci tidak ada di browser. (3 poin)
- Hasilnya mengisi kolom deskripsi sebelum produk disimpan. (3 poin)

Catatan: bonus US-08, US-09, dan US-10 hanya dihitung jika aksinya terlindungi login dan otorisasi di server.

## Bonus lanjutan

### US-15 Urutkan produk

Sebagai pengunjung atau UMKM, saya ingin mengurutkan produk, supaya cepat menemukan yang termurah, terbaru, atau kuotanya paling dekat dengan 100%.

Bernilai 5 poin.

Kriteria selesai:

- Ada pilihan urutan (termurah, termahal, terbaru, atau progres kuota). (3 poin)
- Urutan diterapkan saat mengambil data (query), bukan hanya di tampilan. (2 poin)

### US-16 Paginasi atau muat lebih banyak

Sebagai pengunjung atau UMKM, saya ingin daftar produk tidak terlalu panjang, supaya halaman cepat dibuka.

Bernilai 10 poin.

Kriteria selesai:

- Daftar produk dipecah per halaman atau ada tombol "muat lebih banyak". (4 poin)
- Pembatasan jumlah dilakukan di query database, bukan hanya disembunyikan. (3 poin)
- Navigasi antar halaman berfungsi dan jumlah halaman benar. (3 poin)

### US-17 Produk terkait di halaman detail

Sebagai pengunjung atau UMKM, saya ingin melihat bahan baku atau kemasan lain yang sejenis, supaya saya punya alternatif pilihan.

Bernilai 5 poin.

Kriteria selesai:

- Halaman detail menampilkan beberapa produk lain dari kategori yang sama. (3 poin)
- Produk yang sedang dibuka tidak ikut ditampilkan, dan data diambil dari database. (2 poin)

### US-18 Galeri beberapa foto produk

Sebagai pengunjung atau UMKM, saya ingin melihat beberapa foto satu bahan baku/kemasan, supaya saya tahu bentuk dan spesifikasinya dari berbagai sisi tanpa melihat identitas supplier.

Bernilai 10 poin.

Kriteria selesai:

- Satu produk bisa punya lebih dari satu foto. (4 poin)
- Halaman detail menampilkan galeri dengan foto utama dan gambar kecil. (3 poin)
- Pengunjung bisa berganti foto, dan produk dengan satu foto tetap tampil normal. (3 poin)

### US-19 Status stok dan kuota

Sebagai pengunjung atau UMKM, saya ingin tahu status ketersediaan, sisa slot, dan kuota grup barang, supaya saya tidak memesan barang yang habis atau sudah ditutup.

Bernilai 5 poin.

Kriteria selesai:

- Produk punya status atau jumlah stok/kuota di database. (2 poin)
- Barang yang habis atau slot/kuotanya tidak tersedia diberi penanda jelas dan tombol pesan/checkout disesuaikan. (3 poin)

### US-20 Harga coret (normal vs grosir) dan badge kuota

Sebagai pengunjung atau UMKM, saya ingin melihat perbandingan harga normal vs harga grosir serta label status kuota/promo, supaya saya tahu keuntungan *group-buying* saat kuota 100%.

Bernilai 5 poin.

Kriteria selesai:

- Harga normal dapat tampil dicoret berdampingan dengan harga grosir di kartu dan halaman detail. (3 poin)
- Badge status ("Kuota 100%", "Hampir Penuh", "Baru", atau "Terlaris") tampil berdasarkan data produk. (2 poin)

### US-21 Keranjang, checkout DP + COD & dashboard UMKM

Sebagai pelaku UMKM, saya ingin memasukkan beberapa barang ke keranjang, mengisi data usaha & pembuatan/pengaktifan akun saat *checkout* (lalu diarahkan ke login), melakukan simulasi pembayaran **DP** untuk mengurangi sisa slot kuota 100%, melunasi sisa **COD** saat serah terima, memantau pesanan di **Dashboard UMKM** (yang juga memuat akses katalog & kuota bahan baku), serta mengirim ringkasan via WhatsApp.

Bernilai 15 poin.

Kriteria selesai:

- Tombol "Tambah ke keranjang" berfungsi, keranjang mengubah kuantitas/menghapus item, serta menghitung total harga grosir, nominal **DP**, dan sisa **COD** dengan benar. (4 poin)
- Isi keranjang bertahan saat pindah halaman; *checkout* meminta data UMKM & pembuatan/pengaktifan akun lalu mengarahkan ke halaman login, dan simulasi bayar **DP** di server mengurangi sisa slot/memperbarui kuota menuju 100%. (4 poin)
- Dashboard UMKM (`/umkm`) menampilkan daftar PO/pesanan milik UMKM tersebut, progres kuota 100%, status PO, status **DP**, sisa **COD**, serta tetap menyediakan akses katalog & kuota bahan baku tanpa membocorkan identitas supplier. (4 poin)
- Tersedia aksi mengirim ringkasan pesanan ke WhatsApp nomor tujuan Kulakno. (3 poin)

### US-22 Halaman Tentang, SOP Group-Buying, DP + COD dan kontak

Sebagai pengunjung atau UMKM, saya ingin memahami aturan *group-buying* kuota 100%, skema pembayaran **DP + COD**, alur PO, dan kontak resmi Kulakno.

Bernilai 5 poin.

Kriteria selesai:

- Halaman `/tentang` berisi profil Kulakno, mekanisme kuota 100% & harga grosir, skema **DP + COD**, area/alamat, dan kontak resmi. (3 poin)
- Halaman tertaut dari navigasi atau footer. (2 poin)

### US-23 Bagikan atau salin link produk

Sebagai pengunjung atau UMKM, saya ingin membagikan tautan barang ke rekan usaha, supaya bisa ikut memenuhi kuota grup 100%.

Bernilai 5 poin.

Kriteria selesai:

- Halaman detail punya tombol bagikan atau salin link (Web Share API atau clipboard). (3 poin)
- Ada umpan balik setelah ditekan, misalnya "Link tersalin". (2 poin)

### US-24 Favorit tersimpan di browser

Sebagai pengunjung atau UMKM, saya ingin menandai bahan baku favorit, supaya mudah menemukannya lagi.

Bernilai 10 poin.

Kriteria selesai:

- Ada tombol favorit di kartu atau halaman detail. (4 poin)
- Favorit tersimpan di browser dan bertahan setelah halaman dimuat ulang. (3 poin)
- Ada tampilan yang hanya berisi produk favorit. (3 poin)

### US-25 Mode gelap

Sebagai pengunjung, UMKM, atau Supplier, saya ingin memilih tampilan gelap, supaya nyaman dilihat saat bekerja malam hari.

Bernilai 10 poin.

Kriteria selesai:

- Ada tombol untuk berpindah antara mode terang dan gelap. (4 poin)
- Pilihan diingat setelah halaman dimuat ulang. (3 poin)
- Semua teks tetap terbaca di kedua mode. (3 poin)

### US-26 Metadata SEO dan Open Graph

Sebagai pengelola Kulakno, saya ingin tautan barang tampil rapi saat dibagikan, supaya menarik lebih banyak UMKM bergabung ke kuota grup.

Bernilai 5 poin.

Kriteria selesai:

- Halaman detail memakai `generateMetadata` untuk judul dan deskripsi yang sesuai produk. (3 poin)
- Open Graph memuat nama dan foto produk. (2 poin)

### US-27 sitemap.xml dan robots.txt

Sebagai pengelola Kulakno, saya ingin mesin pencari menemukan halaman katalog dan produk, supaya lebih mudah ditemukan.

Bernilai 5 poin.

Kriteria selesai:

- `sitemap.xml` dibuat dari database dan memuat halaman produk. (3 poin)
- `robots.txt` valid dan menunjuk ke sitemap. (2 poin)

### US-28 Halaman 404 dan loading kustom

Sebagai pengunjung atau pengguna dashboard, saya ingin pesan yang ramah saat halaman tidak ada atau sedang dimuat.

Bernilai 5 poin.

Kriteria selesai:

- Ada `not-found.jsx` kustom dengan tautan kembali ke beranda. (3 poin)
- Ada `loading.jsx` atau skeleton di halaman yang mengambil data. (2 poin)

### US-29 Upload foto ke Supabase Storage

Sebagai Supplier (atau pengguna berwenang), saya ingin mengunggah foto barang dari perangkat, supaya tidak perlu mengisi tautan foto manual.

Bernilai 15 poin.

Kriteria selesai:

- Form barang punya input file foto. (4 poin)
- File diunggah ke Supabase Storage dari server, kunci tidak ada di browser. (4 poin)
- URL foto tersimpan di produk dan foto tampil di katalog. (4 poin)
- Tipe file (gambar) dan ukuran maksimal divalidasi dengan pesan error yang jelas. (3 poin)

### US-30 Dashboard ringkasan operasional

Sebagai Admin, saya ingin melihat ringkasan operasional Kulakno, supaya saya tahu kondisi katalog, sisa slot, kuota 100%, DP/COD, dan PO sekilas.

Bernilai 10 poin.

Kriteria selesai:

- `/admin` menampilkan jumlah produk dan metrik penting dari database. (4 poin)
- Menampilkan jumlah produk per kategori. (3 poin)
- Hanya bisa dibuka setelah login sebagai admin. (3 poin)

### US-31 Kelola kategori

Sebagai Admin, saya ingin mengatur daftar kategori bahan baku dan kemasan, supaya produk terkelompok rapi.

Bernilai 15 poin.

Kriteria selesai:

- Admin bisa menambah kategori. (4 poin)
- Admin bisa mengubah nama kategori. (3 poin)
- Admin bisa menghapus kategori, dan kategori yang masih dipakai produk ditolak atau ditangani dengan jelas. (4 poin)
- Daftar kategori di form produk berasal dari data ini, dan semua aksi memeriksa login & role di server. (4 poin)

### US-32 Kontrol izin upload/tayang atau aktif/nonaktifkan produk

Sebagai Admin, saya ingin memantau dan mengatur izin upload/tayang barang (aktif/nonaktif) tanpa menginput barang baru atas nama supplier, supaya hanya barang yang diizinkan dan siap kuota yang tampil di katalog.

Bernilai 10 poin.

Kriteria selesai:

- Ada kontrol izin upload/tayang atau tombol aktif/nonaktif untuk produk di halaman admin (tanpa form input barang baru supplier). (4 poin)
- Produk nonaktif atau belum diizinkan tayang tidak muncul di katalog publik, dan halaman detailnya menampilkan "tidak ditemukan". (3 poin)
- Aksinya memeriksa login & role di server. (3 poin)

### US-33 Cari dan paginasi di list kelola

Sebagai Admin atau Supplier, saya ingin mencari barang di daftar kelola, supaya cepat menemukan barang tertentu.

Bernilai 10 poin.

Kriteria selesai:

- Ada kolom cari yang menyaring lewat query database. (4 poin)
- Daftar produk dipaginasi. (3 poin)
- Kata kunci dan nomor halaman tersimpan di URL, jadi tetap ada setelah dimuat ulang. (3 poin)

### US-34 Validasi form di server

Sebagai Supplier (atau pengguna berwenang), saya ingin form menolak data yang salah, supaya katalog dan kuota tidak berisi data rusak.

Bernilai 10 poin.

Kriteria selesai:

- Server memvalidasi input: nama wajib, harga/kuota/slot angka positif. (4 poin)
- Pesan error tampil per field di bawah input yang salah. (3 poin)
- Nilai yang sudah diisi tidak hilang saat terjadi error. (3 poin)

### US-35 Ekspor data produk & PO ke CSV

Sebagai Admin, saya ingin mengunduh daftar produk/PO (termasuk status kuota dan DP/COD) dalam format CSV, supaya bisa dibuka di spreadsheet.

Bernilai 10 poin.

Kriteria selesai:

- Ada tombol "Ekspor CSV" yang mengunduh data dari server. (4 poin)
- CSV dibuat di server, kolom dan header jelas, dan karakter khusus (koma, kutip) aman. (3 poin)
- Endpoint memeriksa login & role admin: tanpa izin ditolak. (3 poin)

### US-36 Terakhir dilihat

Sebagai pengunjung atau UMKM, saya ingin melihat barang yang baru saya buka, supaya mudah kembali ke sana.

Bernilai 5 poin.

Kriteria selesai:

- Produk yang dibuka tersimpan di browser dengan batas jumlah tertentu. (3 poin)
- Bagian "Terakhir dilihat" tampil di beranda dan tidak muncul bila masih kosong. (2 poin)

### US-37 Bandingkan 2 produk

Sebagai pengunjung atau UMKM, saya ingin membandingkan dua bahan baku/kemasan, supaya saya bisa memilih yang paling sesuai dengan kebutuhan, harga grosir, dan kuotanya.

Bernilai 15 poin.

Kriteria selesai:

- Pengunjung/UMKM bisa memilih dua produk untuk dibandingkan. (4 poin)
- Halaman perbandingan menampilkan kedua produk berdampingan: foto, kategori, harga grosir/normal, kuota, dan deskripsi. (4 poin)
- Memilih lebih dari dua ditolak dengan pesan atau menggantikan pilihan lama. (4 poin)
- Produk yang tidak ada ditangani dengan jelas, misalnya halaman "tidak ditemukan". (3 poin)

### US-38 Ulasan dan rating

Sebagai UMKM, saya ingin memberi ulasan dan rating kualitas barang setelah transaksi/PO, supaya pembeli lain terbantu.

Bernilai 15 poin.

Kriteria selesai:

- Form ulasan (nama, rating 1 sampai 5, komentar) tampil di halaman detail. (4 poin)
- Ulasan disimpan ke database lewat Server Action dengan validasi di server. (4 poin)
- Daftar ulasan dan rata-rata rating tampil di halaman detail tanpa mengekspos identitas supplier. (4 poin)
- Ada perlindungan spam dasar: batas panjang dan honeypot atau batas kiriman. (3 poin)

### US-39 Moderasi ulasan di admin

Sebagai Admin, saya ingin mengelola ulasan, supaya ulasan yang tidak pantas atau melanggar aturan tidak tampil.

Bernilai 10 poin.

Kriteria selesai:

- Ada halaman admin yang menampilkan semua ulasan. (4 poin)
- Admin bisa menyembunyikan atau menghapus ulasan, dengan login & role diperiksa di server. (3 poin)
- Ulasan yang disembunyikan tidak tampil di halaman publik dan tidak dihitung di rata-rata rating. (3 poin)

### US-40 Catat klik pesan WhatsApp

Sebagai pengelola Kulakno, saya ingin tahu barang mana yang sering diklik untuk pesan WhatsApp, supaya saya bisa memantau minat pesanan dan stok.

Bernilai 10 poin.

Kriteria selesai:

- Klik tombol pesan WhatsApp tercatat di tabel database (produk dan waktu). (4 poin)
- Pencatatan lewat Server Action atau route handler dan tidak menghambat pembukaan WhatsApp. (3 poin)
- Tidak menyimpan data pribadi pengunjung. (3 poin)

### US-41 Produk paling diminati di dashboard

Sebagai Admin, saya ingin melihat barang yang paling sering diklik pesannya, supaya saya tahu produk unggulan *group-buying*.

Bernilai 10 poin.

Kriteria selesai:

- Dashboard menampilkan 5 produk dengan klik pesan terbanyak. (4 poin)
- Angkanya dihitung dari tabel pencatatan klik di database. (3 poin)
- Jika belum ada data, tampil pesan yang jelas. (3 poin)

### US-42 Banner promo di beranda

Sebagai Admin, saya ingin memasang banner promo atau info kuota *group-buying*, supaya pengunjung dan UMKM tahu penawaran aktif.

Bernilai 10 poin.

Kriteria selesai:

- Admin bisa membuat dan mengubah banner (judul, teks, gambar, tautan), dengan login & role diperiksa di server. (4 poin)
- Beranda menampilkan banner aktif dari database. (3 poin)
- Banner bisa dinonaktifkan, dan banner nonaktif tidak tampil. (3 poin)

### US-43 Pengaturan Kulakno dari admin

Sebagai Admin, saya ingin mengubah data Kulakno (nama, nomor WhatsApp, jam operasional, area/alamat) tanpa mengedit kode, supaya mudah diperbarui.

Bernilai 15 poin.

Kriteria selesai:

- Halaman admin mengubah nama, nomor WhatsApp, jam operasional, dan alamat, tersimpan di database. (4 poin)
- Tombol pesan WhatsApp memakai nomor dari pengaturan ini, dengan `lib/toko.js` sebagai cadangan. (4 poin)
- Halaman publik (header, footer, tentang) memakai nama dan jam operasional dari database. (4 poin)
- Nomor WhatsApp divalidasi, dan aksinya memeriksa login & role di server. (3 poin)

### US-44 Kelola akun, pendaftaran supplier & role

Sebagai Admin, saya ingin mengelola pendaftaran supplier dan akun pengguna/role, supaya akses sistem dan kemitraan terkontrol aman.

Bernilai 15 poin.

Kriteria selesai:

- Admin bisa menambah/memverifikasi akun (termasuk menyetujui pendaftaran supplier atau menambah admin baru) dan melihat daftar pengguna/role di halaman admin. (4 poin)
- Daftar pengguna/role tampil di halaman admin. (4 poin)
- Admin bisa menonaktifkan atau mengubah status akun lain, tapi tidak mengunci akunnya sendiri secara tidak sengaja. (4 poin)
- Semua aksi diperiksa login & role-nya di server. (3 poin)

### US-45 Log aktivitas, kelola PO & pelunasan COD

Sebagai Admin, saya ingin melihat log aktivitas serta mengelola status PO grup dan pelunasan **COD** saat serah terima (ketika kuota mencapai 100%), supaya seluruh proses PO dan pembayaran terlacak dengan jelas.

Bernilai 10 poin.

Kriteria selesai:

- Perubahan data barang, slot/kuota, status PO, dan pelunasan **COD** mencatat log: siapa, aksi, dan kapan (serta PO yang kuotanya 100% dapat diproses/diperbarui statusnya oleh Admin). (4 poin)
- Halaman admin menampilkan riwayat/log terbaru, kontrol status PO, dan status pelunasan COD. (3 poin)
- Tanpa login & hak admin, halaman dan aksi tidak bisa diakses. (3 poin)

### US-46 Impor produk dari CSV

Sebagai Supplier (atau pengguna berwenang sesuai aturan role), saya ingin memasukkan banyak barang sekaligus lewat CSV, supaya tidak mengetik satu per satu.

Bernilai 15 poin.

Kriteria selesai:

- Ada form unggah CSV dengan pemeriksaan login & role di server. (4 poin)
- Setiap baris divalidasi (kolom wajib, harga/kuota/slot angka), dan baris yang salah dilaporkan beserta nomor barisnya. (4 poin)
- Baris yang valid disimpan sekaligus ke database. (4 poin)
- Ringkasan hasil (berhasil dan gagal) ditampilkan. (3 poin)

### US-47 Atur urutan tampil produk

Sebagai Admin, saya ingin mengatur urutan tampil produk, supaya barang *group-buying* prioritas atau kuota unggulan tampil lebih dulu.

Bernilai 10 poin.

Kriteria selesai:

- Produk punya kolom urutan di database. (4 poin)
- Admin bisa menaikkan dan menurunkan urutan produk. (3 poin)
- Katalog publik mengikuti urutan tersebut. (3 poin)

### US-48 Varian harga per ukuran atau kemasan

Sebagai pengunjung atau UMKM, saya ingin memilih ukuran atau kemasan dengan harga yang sesuai, supaya saya memesan ukuran yang tepat.

Bernilai 15 poin.

Kriteria selesai:

- Ada tabel varian di database (produk, nama varian, harga). (4 poin)
- Supplier/pengguna berwenang bisa mengelola varian per produk. (4 poin)
- Halaman detail menampilkan pilihan varian, dan harga berubah sesuai pilihan. (4 poin)
- Pesan WhatsApp memuat varian dan harga yang dipilih. (3 poin)

### US-49 Halaman per kategori

Sebagai pengunjung atau UMKM, saya ingin membuka halaman khusus satu kategori bahan baku/kemasan, supaya bisa dibagikan dan mudah ditemukan.

Bernilai 10 poin.

Kriteria selesai:

- Halaman `/kategori/[slug]` menampilkan produk kategori itu dari database tanpa membocorkan identitas supplier. (4 poin)
- Kategori yang tidak ada menampilkan "tidak ditemukan". (3 poin)
- Nama kategori di kartu atau halaman detail tertaut ke halaman tersebut. (3 poin)

### US-50 Asisten AI tanya jawab produk, kuota & DP + COD

Sebagai pengunjung atau UMKM, saya ingin bertanya tentang spesifikasi barang, aturan kuota 100%, dan skema **DP + COD** langsung di halaman detail, supaya saya mendapat jawaban cepat.

Bernilai 15 poin.

Kriteria selesai:

- Ada kotak tanya di halaman detail produk. (4 poin)
- Jawaban dari LLM dipanggil dari server, kunci tidak ada di browser, jawabannya hanya berdasar data produk/kuota/aturan, dan tidak membocorkan identitas supplier. (4 poin)
- Panjang pertanyaan dibatasi, dan error atau timeout ditangani dengan pesan yang jelas. (4 poin)
- Ada pembatasan kiriman dasar agar tidak disalahgunakan. (3 poin)

## Tambahan di Luar US-50

### US-51 Pendaftaran & Dashboard Supplier

Sebagai mitra penyedia pasokan (Supplier), saya ingin mendaftar dan mengakses Dashboard Supplier (`/supplier`) yang terproteksi login & role untuk mengelola barang/kuota/stok milik sendiri dan memantau PO.

Bernilai 10 poin.

Kriteria selesai:

- Tersedia alur daftar & Dashboard Supplier (`/supplier`) terproteksi login & role di server. (4 poin)
- Supplier dapat mengelola barang, harga grosir, target kuota 100%, dan stok miliknya sendiri serta memantau PO terkait. (3 poin)
- Identitas asli supplier tidak ditampilkan di halaman publik maupun UMKM. (3 poin)

### US-52 Kontrol izin upload/tayang barang oleh Admin

Sebagai Admin, saya ingin memantau seluruh barang/kuota/PO dan mengatur izin upload/tayang barang tanpa menginput barang baru atas nama supplier.

Bernilai 10 poin.

Kriteria selesai:

- Admin dapat memantau barang & mengatur izin upload/tayang barang, tanpa form/aksi menginput barang baru atas nama supplier. (5 poin)
- Aksi dicek login & role admin di server, serta barang yang belum diizinkan/nonaktif tidak tampil di katalog publik. (5 poin)

### US-53 Simulasi pembayaran DP mengurangi slot & pelunasan COD serah terima

Sebagai pelaku UMKM dan Admin, saya ingin simulasi pembayaran **DP** mengurangi sisa slot/memperbarui kuota 100% di server dan pelunasan **COD** dicatat saat serah terima barang.

Bernilai 10 poin.

Kriteria selesai:

- Simulasi bayar DP di server mengurangi sisa slot/memperbarui progres kuota 100% dan mencatat status DP + sisa COD. (5 poin)
- Admin dapat memperbarui pelunasan COD saat serah terima barang dengan validasi di server. (5 poin)
# SQL Belum Dijalankan di Supabase

Jalankan blok SQL berikut secara berurutan di **Supabase > SQL Editor > New query** (semuanya idempoten / aman dijalankan ulang).

---

## Persiapan Repo — Skema Dasar Kulakno (`docs/schema.sql` baris 1–532)
- Membentuk tabel `profil_pengguna`, `profil_umkm`, `profil_supplier`, `produk` (kolom group-buying: `harga_grosir`, `satuan`, `target_kuota`, `kuota_terkumpul`, `dp_persen`, `status_tayang`, `urutan`), `po_pesanan`, `log_aktivitas`, sequence `po_kode_seq`, fungsi `cek_role_pengguna`, trigger `trg_produk_batasi_supplier`, fungsi `buat_po_dp_internal`, `proses_simulasi_dp_po`, `proses_checkout_dp`, `lunasi_cod`, seluruh RLS policy, serta 6 data awal bahan baku & kemasan Kulakno.
- **Sumber:** seluruh bagian awal `docs/schema.sql` (sebelum komentar `-- US-xx` tambahan).

## US-08 — Trigger pembatas supplier (`-- US-08`)
- Memperketat fungsi trigger `public.produk_batasi_supplier()` dan `trg_produk_batasi_supplier` agar `INSERT` dari role `supplier` menolak perubahan `status_tayang` ke `aktif`/`kuota_tercapai` maupun pengisian `kuota_terkumpul` selain `0`, sambil memaksa status awal `menunggu_izin`.
- **Sumber:** blok `-- US-08` di akhir `docs/schema.sql`.

## US-12 — Kolom varian kemasan opsional (`-- US-12`)
- Menambahkan kolom `varian_kemasan text` pada tabel `public.produk`.
- **Sumber:** blok `-- US-12` di akhir `docs/schema.sql`.

## US-15 — Kolom generated `progres_kuota` (`-- US-15`)
- Menambahkan kolom generated `progres_kuota` (`round(kuota_terkumpul * 100.0 / target_kuota, 2)`) pada tabel `public.produk`.
- **Sumber:** blok `-- US-15` di akhir `docs/schema.sql`.

## US-18 — Tabel `produk_foto` (`-- US-18`)
- Membuat tabel `public.produk_foto` (`produk_id`, `url`, `urutan`) dan RLS policy untuk akses baca publik produk tayang, kelola oleh supplier pemilik terverifikasi, serta admin.
- **Sumber:** blok `-- US-18` di akhir `docs/schema.sql`.

## US-21 — Index unik `referensi_simulasi_dp` (`-- US-21`)
- Membuat unique partial index `po_pesanan_referensi_dp_uidx` pada `public.po_pesanan (referensi_simulasi_dp)`.
- **Sumber:** blok `-- US-21` di akhir `docs/schema.sql`.

## US-29 — Bucket Storage `foto-produk` (`-- US-29`)
- Membuat bucket publik `foto-produk` di `storage.buckets` tanpa policy tulis untuk `anon`/`authenticated` (upload hanya dilakukan dari server memakai `SUPABASE_SECRET_KEY`).
- **Sumber:** blok `-- US-29` di akhir `docs/schema.sql`.

## US-31 — Tabel `kategori` dan `ubah_nama_kategori` (`-- US-31`)
- Membuat tabel `public.kategori` (`nama`, `slug`, `urutan`), RLS (`kategori_publik_baca`, `kategori_admin_kelola`), seed dari `distinct produk.kategori`, serta fungsi transaksi `public.ubah_nama_kategori(p_id, p_nama, p_slug)`.
- **Sumber:** blok `-- US-31` di akhir `docs/schema.sql`.

## US-38 — Tabel `ulasan` dan `batas_kirim` (`-- US-38`)
- Membuat tabel `public.ulasan` dan RLS (`ulasan_publik_baca`, `ulasan_admin_kelola`), serta tabel `public.batas_kirim` (RLS aktif tanpa akses publik untuk rate limiting hash).
- **Sumber:** blok `-- US-38` di akhir `docs/schema.sql`.

## US-40 — Tabel `klik_wa` (`-- US-40`)
- Membuat tabel `public.klik_wa` (`produk_id`, `created_at`) dengan RLS aktif tanpa akses publik (insert hanya via server).
- **Sumber:** blok `-- US-40` di akhir `docs/schema.sql`.

## US-41 — Fungsi `top_klik_wa` (`-- US-41`)
- Membuat fungsi `public.top_klik_wa(p_limit integer default 5)` (`security definer`) yang memeriksa `cek_role_pengguna('admin')` dan mengembalikan 5 produk dengan klik WhatsApp terbanyak.
- **Sumber:** blok `-- US-41` di akhir `docs/schema.sql`.

## US-42 — Tabel `banner` (`-- US-42`)
- Membuat tabel `public.banner` dan RLS policy (`banner_publik_baca` hanya untuk banner aktif, `banner_admin_kelola` untuk admin).
- **Sumber:** blok `-- US-42` di akhir `docs/schema.sql`.

## US-43 — Tabel `pengaturan_toko` (`-- US-43`)
- Membuat tabel satu baris `public.pengaturan_toko` (`id = 1`), RLS baca publik & kelola admin, serta data awal dari `lib/toko.js`.
- **Sumber:** blok `-- US-43` di akhir `docs/schema.sql`.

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

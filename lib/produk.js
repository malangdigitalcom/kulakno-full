/**
 * Konstanta kolom produk yang aman ditampilkan ke publik & UMKM.
 * Tidak pernah menyertakan supplier_id atau relasi profil_supplier.
 */
export const KOLOM_PRODUK_PUBLIK =
  "id, nama, harga, harga_grosir, satuan, target_kuota, kuota_terkumpul, dp_persen, deskripsi, foto_url, kategori, status_tayang, varian_kemasan, urutan, created_at";

/**
 * Kolom produk untuk halaman kelola (Supplier / Admin).
 */
export const KOLOM_PRODUK_KELOLA =
  "id, supplier_id, nama, harga, harga_grosir, satuan, target_kuota, kuota_terkumpul, dp_persen, deskripsi, foto_url, kategori, status_tayang, varian_kemasan, urutan, created_at";

export function hitungRingkasanKuota(produk) {
  const target = Math.max(1, Number(produk?.target_kuota ?? 100));
  const terkumpul = Math.max(0, Number(produk?.kuota_terkumpul ?? 0));
  const sisaSlot = Math.max(0, target - terkumpul);
  const persen = Math.min(100, Math.round((terkumpul / target) * 100));
  const hargaNormal = Math.max(0, Number(produk?.harga ?? 0));
  const hargaGrosirRaw = produk?.harga_grosir;
  const hargaGrosir =
    hargaGrosirRaw === null || hargaGrosirRaw === undefined || Number(hargaGrosirRaw) <= 0
      ? hargaNormal
      : Number(hargaGrosirRaw);

  return {
    target,
    terkumpul,
    sisaSlot,
    persen,
    hargaNormal,
    hargaGrosir,
    satuan: produk?.satuan || "unit",
  };
}

export function escapePolaLike(teks) {
  return String(teks ?? "")
    .trim()
    .replace(/\\/g, "\\\\")
    .replace(/%/g, "\\%")
    .replace(/_/g, "\\_")
    .replace(/,/g, "\\,");
}

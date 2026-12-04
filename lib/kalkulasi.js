/**
 * Rumus terpusat kalkulasi DP + COD agar identik di client dan server (SQL).
 */
export function hitungPembayaranDpCod({ hargaSatuan, jumlah = 1, dpPersen = 30 }) {
  const qty = Math.max(1, Math.floor(Number(jumlah) || 1));
  const harga = Math.max(0, Math.round(Number(hargaSatuan) || 0));
  const persenDp = Math.min(100, Math.max(0, Number(dpPersen ?? 30)));
  const total = harga * qty;
  const nominalDp = Math.round(total * (persenDp / 100));
  const sisaCod = total - nominalDp;

  return {
    qty,
    hargaSatuan: harga,
    dpPersen: persenDp,
    total,
    nominalDp,
    sisaCod,
  };
}

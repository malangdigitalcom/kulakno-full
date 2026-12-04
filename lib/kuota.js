export function hitungKuota(produk) {
  const target = Math.max(1, Number(produk?.target_kuota ?? 100));
  const terkumpul = Math.max(0, Number(produk?.kuota_terkumpul ?? 0));
  const sisaSlot = Math.max(0, target - terkumpul);
  const persen = Math.min(100, Math.round((terkumpul / target) * 100));
  const statusTayang = produk?.status_tayang || "aktif";

  let status = "tersedia";
  let label = `Sisa ${sisaSlot} slot`;

  if (statusTayang === "nonaktif" || statusTayang === "menunggu_izin") {
    status = "ditutup";
    label = "Ditutup";
  } else if (statusTayang === "kuota_tercapai" || sisaSlot <= 0) {
    status = "kuota_penuh";
    label = "Kuota Penuh – menunggu PO";
  } else if (persen >= 80) {
    status = "hampir_penuh";
    label = `Sisa ${sisaSlot} slot`;
  }

  return {
    target,
    terkumpul,
    persen,
    sisaSlot,
    status,
    label,
    bisaDipesan: status === "tersedia" || status === "hampir_penuh",
  };
}

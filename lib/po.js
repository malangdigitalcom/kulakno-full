export const STATUS_PO_VALID = [
  "menunggu_kuota",
  "kuota_100",
  "diproses_po",
  "siap_serah_terima",
  "selesai",
  "dibatalkan",
];

export const LABEL_STATUS_PO = {
  menunggu_kuota: "Menunggu Kuota 100%",
  kuota_100: "Kuota 100% Tercapai",
  diproses_po: "Diproses PO Kolektif",
  siap_serah_terima: "Siap Serah Terima (COD)",
  selesai: "Selesai",
  dibatalkan: "Dibatalkan",
};

const TRANSISI_DIizinkan = {
  menunggu_kuota: ["kuota_100", "dibatalkan"],
  kuota_100: ["diproses_po", "dibatalkan"],
  diproses_po: ["siap_serah_terima", "dibatalkan"],
  siap_serah_terima: ["selesai", "dibatalkan"],
  selesai: [],
  dibatalkan: [],
};

export function transisiPoValid(dari, ke) {
  if (!STATUS_PO_VALID.includes(dari) || !STATUS_PO_VALID.includes(ke)) {
    return false;
  }
  return (TRANSISI_DIizinkan[dari] ?? []).includes(ke);
}

export function daftarTujuanBerikutnya(statusSekarang) {
  return TRANSISI_DIizinkan[statusSekarang] ?? [];
}

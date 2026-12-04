import { formatRupiah } from "@/lib/format";
import { hitungPembayaranDpCod } from "@/lib/kalkulasi";
import { hitungKuota } from "@/lib/kuota";
import { hitungRingkasanKuota } from "@/lib/produk";
import { toko } from "@/lib/toko";

export default function TombolWhatsApp({
  produk,
  jumlah = 1,
  varian = null,
  nomorWa = toko.nomorWhatsApp,
  namaToko = toko.nama,
  disabled = false,
}) {
  const { target, terkumpul, hargaGrosir, satuan } = hitungRingkasanKuota(produk);
  const { sisaSlot, persen, label: labelKuota, bisaDipesan } = hitungKuota(produk);
  const nonaktif = disabled || !bisaDipesan;
  const hargaAktif = varian?.harga_grosir ?? hargaGrosir;
  const { qty, total, nominalDp, sisaCod } = hitungPembayaranDpCod({
    hargaSatuan: hargaAktif,
    jumlah,
    dpPersen: produk?.dp_persen ?? 30,
  });

  const nomor = String(nomorWa || toko.nomorWhatsApp).replace(/\D/g, "");
  const namaVarian = typeof varian === "string" ? varian : varian?.nama_varian;
  const labelVarian = namaVarian ? ` (Varian: ${namaVarian})` : "";
  const infoKuota =
    sisaSlot > 0
      ? `progres kuota grup ${persen}% (${terkumpul}/${target} ${satuan}), sisa ${sisaSlot} slot`
      : `kuota grup 100% tercapai (${terkumpul}/${target} ${satuan})`;

  const pesan = `Halo ${namaToko}, saya ingin memesan ${produk.nama}${labelVarian} sebanyak ${qty} ${satuan} @ ${formatRupiah(hargaAktif)}/${satuan}. Total ${formatRupiah(total)}, DP ${formatRupiah(nominalDp)}, sisa COD ${formatRupiah(sisaCod)} (${infoKuota}).`;
  const urlWhatsApp = `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;

  if (nonaktif) {
    return (
      <span
        aria-disabled="true"
        className="inline-flex w-full cursor-not-allowed items-center justify-center rounded-lg border border-garis bg-permukaan px-5 py-3 font-semibold text-teks-lembut sm:w-auto"
      >
        {labelKuota === "Ditutup" ? "Ditutup" : "Kuota Penuh – menunggu PO"}
      </span>
    );
  }

  return (
    <a
      href={urlWhatsApp}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex w-full items-center justify-center rounded-lg bg-utama px-5 py-3 font-semibold text-white hover:bg-utama-gelap sm:w-auto"
    >
      Pesan via WhatsApp
    </a>
  );
}

import { formatRupiah } from "@/lib/format";
import { hitungRingkasanKuota } from "@/lib/produk";
import { toko } from "@/lib/toko";

export default function TombolWhatsApp({
  produk,
  jumlah = 1,
  varian = null,
  nomorWa = toko.nomorWhatsApp,
  namaToko = toko.nama,
}) {
  const { target, terkumpul, sisaSlot, persen, hargaGrosir, satuan } = hitungRingkasanKuota(produk);
  const hargaAktif = varian?.harga_grosir ?? hargaGrosir;
  const qty = Math.max(1, Number(jumlah) || 1);
  const nomor = String(nomorWa || toko.nomorWhatsApp).replace(/\D/g, "");
  const labelVarian = varian?.nama_varian ? ` (Varian: ${varian.nama_varian})` : "";
  const infoKuota =
    sisaSlot > 0
      ? `progres kuota grup ${persen}% (${terkumpul}/${target} ${satuan}), sisa ${sisaSlot} slot`
      : `kuota grup 100% tercapai (${terkumpul}/${target} ${satuan})`;

  const pesan = `Halo ${namaToko}, saya ingin memesan ${produk.nama}${labelVarian} sebanyak ${qty} ${satuan} dengan harga grosir ${formatRupiah(hargaAktif)}/${satuan} (${infoKuota}).`;
  const urlWhatsApp = `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;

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

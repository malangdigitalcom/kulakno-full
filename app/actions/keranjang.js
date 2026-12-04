"use server";

import { hitungPembayaranDpCod } from "@/lib/kalkulasi";
import { hitungKuota } from "@/lib/kuota";
import { hitungRingkasanKuota, KOLOM_PRODUK_PUBLIK } from "@/lib/produk";
import { buatClientPublik } from "@/lib/supabase/server";

export async function ambilDataKeranjang(itemsKlien = []) {
  if (!Array.isArray(itemsKlien) || itemsKlien.length === 0) {
    return { items: [], ringkasan: { totalGrosir: 0, totalDp: 0, totalCod: 0 } };
  }

  const daftarId = Array.from(
    new Set(
      itemsKlien
        .map((it) => Number(it?.produkId))
        .filter((id) => Number.isSafeInteger(id) && id > 0)
    )
  ).slice(0, 50);

  if (daftarId.length === 0) {
    return { items: [], ringkasan: { totalGrosir: 0, totalDp: 0, totalCod: 0 } };
  }

  try {
    const supabase = buatClientPublik();
    const { data: daftarProduk } = await supabase
      .from("produk")
      .select(KOLOM_PRODUK_PUBLIK)
      .in("id", daftarId);

    const petaProduk = new Map((daftarProduk ?? []).map((p) => [p.id, p]));

    let totalGrosir = 0;
    let totalDp = 0;
    let totalCod = 0;

    const items = itemsKlien
      .map((item) => {
        const produkId = Number(item?.produkId);
        const produk = petaProduk.get(produkId);
        if (!produk) {
          return {
            produkId,
            varianId: item?.varianId ?? null,
            varianLabel: item?.varianLabel ?? "",
            qty: Math.max(1, Math.floor(Number(item?.qty) || 1)),
            tersedia: false,
            alasanTidakTersedia: "Barang sudah tidak tersedia atau dihapus.",
            nama: `Produk #${produkId}`,
            satuan: "unit",
            foto_url: "/produk/kopi.svg",
            sisaSlot: 0,
            total: 0,
            nominalDp: 0,
            sisaCod: 0,
          };
        }

        const { hargaGrosir, satuan } = hitungRingkasanKuota(produk);
        const { sisaSlot, bisaDipesan, label } = hitungKuota(produk);
        const tayangAktif = produk.status_tayang === "aktif" && bisaDipesan && sisaSlot > 0;
        const qtyDiminta = Math.max(1, Math.floor(Number(item?.qty) || 1));
        const qtyValid = tayangAktif ? Math.min(qtyDiminta, sisaSlot) : qtyDiminta;

        const { total, nominalDp, sisaCod } = hitungPembayaranDpCod({
          hargaSatuan: hargaGrosir,
          jumlah: qtyValid,
          dpPersen: produk.dp_persen ?? 30,
        });

        if (tayangAktif) {
          totalGrosir += total;
          totalDp += nominalDp;
          totalCod += sisaCod;
        }

        return {
          produkId: produk.id,
          varianId: item?.varianId ?? null,
          varianLabel: item?.varianLabel ?? "",
          nama: produk.nama,
          kategori: produk.kategori,
          satuan,
          foto_url: produk.foto_url || "/produk/kopi.svg",
          hargaSatuan: hargaGrosir,
          dpPersen: produk.dp_persen ?? 30,
          qty: qtyValid,
          qtyMelebihiStok: tayangAktif && qtyDiminta > sisaSlot,
          sisaSlot,
          tersedia: tayangAktif,
          alasanTidakTersedia: tayangAktif ? null : label,
          total,
          nominalDp,
          sisaCod,
        };
      })
      .filter((x) => Number.isSafeInteger(x.produkId) && x.produkId > 0);

    return {
      items,
      ringkasan: { totalGrosir, totalDp, totalCod },
    };
  } catch {
    return {
      items: [],
      ringkasan: { totalGrosir: 0, totalDp: 0, totalCod: 0 },
      error: "Gagal mengambil data keranjang dari server.",
    };
  }
}

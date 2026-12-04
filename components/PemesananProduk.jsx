"use client";

import { useState } from "react";
import { useKeranjang } from "@/components/KeranjangProvider";
import TombolWhatsApp from "@/components/TombolWhatsApp";
import { formatRupiah } from "@/lib/format";
import { hitungPembayaranDpCod } from "@/lib/kalkulasi";
import { hitungKuota } from "@/lib/kuota";
import { hitungRingkasanKuota } from "@/lib/produk";

export default function PemesananProduk({
  produk,
  nomorWa,
  namaToko,
  children,
}) {
  const { tambahItem } = useKeranjang();
  const { hargaGrosir, satuan } = hitungRingkasanKuota(produk);
  const { sisaSlot, bisaDipesan, label: labelKuota } = hitungKuota(produk);
  const daftarVarianKemasan = String(produk?.varian_kemasan ?? "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);

  const [jumlah, setJumlah] = useState(1);
  const [varianTerpilih, setVarianTerpilih] = useState(daftarVarianKemasan[0] ?? "");
  const [notifKeranjang, setNotifKeranjang] = useState(false);

  const nonaktif = !bisaDipesan;
  const maksQty = Math.max(1, sisaSlot);
  const qtyValid = Math.min(maksQty, Math.max(1, Number(jumlah) || 1));

  const { total, nominalDp, sisaCod, dpPersen } = hitungPembayaranDpCod({
    hargaSatuan: hargaGrosir,
    jumlah: qtyValid,
    dpPersen: produk?.dp_persen ?? 30,
  });

  function ubahQty(nilaiBaru) {
    const angka = Math.floor(Number(nilaiBaru) || 1);
    setJumlah(Math.min(maksQty, Math.max(1, angka)));
  }

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-garis bg-latar p-4">
      {nonaktif && (
        <p role="status" className="rounded-lg border border-garis bg-permukaan px-3 py-2 text-xs font-semibold text-bahaya">
          Status barang: {labelKuota}
        </p>
      )}
      {daftarVarianKemasan.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-teks-lembut">Pilih varian kemasan</span>
          <div className="flex flex-wrap gap-2">
            {daftarVarianKemasan.map((opsi) => (
              <button
                key={opsi}
                type="button"
                onClick={() => setVarianTerpilih(opsi)}
                aria-pressed={varianTerpilih === opsi}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  varianTerpilih === opsi
                    ? "border-utama bg-utama text-white"
                    : "border-garis bg-permukaan text-teks hover:border-utama"
                }`}
              >
                {opsi}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-semibold text-teks">Jumlah ({satuan})</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={nonaktif || qtyValid <= 1}
            onClick={() => ubahQty(qtyValid - 1)}
            aria-label="Kurangi jumlah"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-garis bg-permukaan text-base font-bold text-teks disabled:opacity-50"
          >
            -
          </button>
          <input
            type="number"
            min={1}
            max={maksQty}
            disabled={nonaktif}
            value={qtyValid}
            onChange={(e) => ubahQty(e.target.value)}
            aria-label="Jumlah pesanan"
            className="h-10 w-20 rounded-lg border border-garis bg-latar px-2 text-center text-sm font-bold text-teks disabled:opacity-50"
          />
          <button
            type="button"
            disabled={nonaktif || qtyValid >= maksQty}
            onClick={() => ubahQty(qtyValid + 1)}
            aria-label="Tambah jumlah"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-garis bg-permukaan text-base font-bold text-teks disabled:opacity-50"
          >
            +
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-1.5 rounded-lg bg-permukaan p-3 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-teks-lembut">Total harga grosir ({qtyValid} {satuan})</span>
          <span className="font-bold text-teks">{formatRupiah(total)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-teks-lembut">Simulasi DP ({dpPersen}%)</span>
          <span className="font-bold text-utama">{formatRupiah(nominalDp)}</span>
        </div>
        <div className="flex items-center justify-between border-t border-garis pt-1.5">
          <span className="text-teks-lembut">Sisa COD saat serah terima</span>
          <span className="font-bold text-harga">{formatRupiah(sisaCod)}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={nonaktif}
          onClick={() => {
            tambahItem({
              produkId: produk.id,
              qty: qtyValid,
              varianId: null,
              varianLabel: varianTerpilih || "",
            });
            setNotifKeranjang(true);
            setTimeout(() => setNotifKeranjang(false), 2000);
          }}
          className="inline-flex w-full items-center justify-center rounded-lg border border-utama bg-latar px-5 py-3 font-semibold text-utama transition-colors hover:bg-permukaan disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {nonaktif ? labelKuota : "Tambah ke keranjang"}
        </button>
        <TombolWhatsApp
          produk={produk}
          jumlah={qtyValid}
          varian={varianTerpilih || null}
          nomorWa={nomorWa}
          namaToko={namaToko}
          disabled={nonaktif}
        />
        {children}
      </div>
      {notifKeranjang && (
        <p role="status" className="text-xs font-semibold text-utama">
          Ditambahkan ke keranjang.
        </p>
      )}
    </div>
  );
}

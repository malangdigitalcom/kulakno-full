import { formatRupiah } from "@/lib/format";
import { hitungRingkasanKuota } from "@/lib/produk";

export default function HargaGrosir({ produk, ukuran = "kartu", tampilSatuan = false }) {
  const { hargaNormal, hargaGrosir, satuan } = hitungRingkasanKuota(produk);
  const selisih = hargaNormal - hargaGrosir;
  const adaHemat = selisih > 0 && hargaNormal > 0;
  const persenHemat = adaHemat ? Math.round((selisih / hargaNormal) * 100) : 0;

  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <p
        className={`rounded-md bg-harga-latar font-bold text-harga ${
          ukuran === "detail" ? "px-3 py-1 text-xl" : "px-2 py-0.5 text-sm"
        }`}
      >
        {formatRupiah(hargaGrosir)}
        {tampilSatuan && <span className="ml-1 text-sm font-semibold">/ {satuan}</span>}
      </p>
      {adaHemat && (
        <>
          <span className="text-xs text-teks-lembut line-through sm:text-sm">
            {formatRupiah(hargaNormal)}
          </span>
          <span className="rounded bg-permukaan px-1.5 py-0.5 text-xs font-semibold text-utama border border-garis">
            Hemat {formatRupiah(selisih)} ({persenHemat}%)
          </span>
        </>
      )}
    </div>
  );
}

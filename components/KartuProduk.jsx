import Link from "next/link";
import { formatRupiah } from "@/lib/format";
import { hitungRingkasanKuota } from "@/lib/produk";

export default function KartuProduk({ produk }) {
  const { target, terkumpul, sisaSlot, persen, hargaNormal, hargaGrosir, satuan } =
    hitungRingkasanKuota(produk);
  const adaDiskonGrosir = hargaNormal > hargaGrosir;

  return (
    <Link
      href={`/produk/${produk.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-garis bg-latar transition-colors hover:border-utama"
    >
      <img
        src={produk.foto_url || "/produk/kopi.svg"}
        alt={produk.nama}
        className="aspect-square w-full bg-permukaan object-cover"
      />
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-teks-lembut">
          <span>{produk.kategori || "Bahan baku"}</span>
          <span>per {satuan}</span>
        </div>
        <h3 className="font-semibold leading-snug group-hover:text-utama">{produk.nama}</h3>

        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <p className="rounded-md bg-harga-latar px-2 py-0.5 text-sm font-bold text-harga">
            {formatRupiah(hargaGrosir)}
          </p>
          {adaDiskonGrosir && (
            <span className="text-xs text-teks-lembut line-through">
              {formatRupiah(hargaNormal)}
            </span>
          )}
        </div>

        <div className="mt-auto flex flex-col gap-1.5 pt-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-utama">Kuota {persen}%</span>
            <span className="text-teks-lembut">
              {sisaSlot > 0 ? `Sisa ${sisaSlot} slot` : "Kuota penuh"}
            </span>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-permukaan"
            role="progressbar"
            aria-valuenow={persen}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Progres kuota ${produk.nama}: ${persen}%`}
          >
            <div
              className="h-full rounded-full bg-utama transition-all"
              style={{ width: `${persen}%` }}
            />
          </div>
          <p className="text-xs text-teks-lembut">
            {terkumpul}/{target} {satuan} terkumpul
          </p>
        </div>
      </div>
    </Link>
  );
}

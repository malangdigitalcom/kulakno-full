import Link from "next/link";
import BadgeKuota from "@/components/BadgeKuota";
import HargaGrosir from "@/components/HargaGrosir";
import TombolBandingkan from "@/components/TombolBandingkan";
import TombolFavorit from "@/components/TombolFavorit";
import { hitungKuota } from "@/lib/kuota";
import { hitungRingkasanKuota } from "@/lib/produk";

export default function KartuProduk({ produk, terlaris = false, ratingInfo = null }) {
  const { target, terkumpul, satuan } = hitungRingkasanKuota(produk);
  const { persen, status, label } = hitungKuota(produk);

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-garis bg-latar transition-colors hover:border-utama">
      <Link href={`/produk/${produk.id}`} className="block">
        <img
          src={produk.foto_url || "/produk/kopi.svg"}
          alt={produk.nama}
          className="aspect-square w-full bg-permukaan object-cover"
        />
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <BadgeKuota produk={produk} terlaris={terlaris} maks={2} />
          <div className="ml-auto flex flex-wrap items-center justify-end gap-1.5">
            <TombolBandingkan produkId={produk.id} namaProduk={produk.nama} />
            <TombolFavorit produkId={produk.id} namaProduk={produk.nama} />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-teks-lembut">
          <span>{produk.kategori || "Bahan baku"}</span>
          <span>per {satuan}</span>
        </div>
        <Link href={`/produk/${produk.id}`} className="font-semibold leading-snug group-hover:text-utama">
          {produk.nama}
        </Link>

        <HargaGrosir produk={produk} ukuran="kartu" />

        {ratingInfo && ratingInfo.jumlah > 0 && (
          <p className="text-xs font-semibold text-harga">
            ★ {ratingInfo.rataRata} ({ratingInfo.jumlah} ulasan)
          </p>
        )}

        <div className="mt-auto flex flex-col gap-1.5 pt-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-utama">Kuota {persen}%</span>
            <span
              className={
                status === "kuota_penuh" || status === "ditutup"
                  ? "font-semibold text-bahaya"
                  : status === "hampir_penuh"
                    ? "font-semibold text-harga"
                    : "text-teks-lembut"
              }
            >
              {label}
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
    </div>
  );
}

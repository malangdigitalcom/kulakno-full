import Link from "next/link";
import { notFound } from "next/navigation";
import HargaGrosir from "@/components/HargaGrosir";
import PemesananProduk from "@/components/PemesananProduk";
import { formatRupiah } from "@/lib/format";
import { hitungKuota } from "@/lib/kuota";
import { hitungRingkasanKuota, KOLOM_PRODUK_PUBLIK } from "@/lib/produk";
import { buatClientPublik } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Bandingkan 2 Produk — Kulakno",
  description: "Bandingkan spesifikasi, harga grosir, hemat, progres kuota 100%, dan DP + COD antara dua bahan baku.",
};

export default async function HalamanBandingkan({ searchParams }) {
  const sp = await searchParams;
  const aRaw = String(sp?.a ?? "").trim();
  const bRaw = String(sp?.b ?? "").trim();

  const aValid = /^\d+$/.test(aRaw) ? Number(aRaw) : NaN;
  const bValid = /^\d+$/.test(bRaw) ? Number(bRaw) : NaN;

  if (!Number.isSafeInteger(aValid) || !Number.isSafeInteger(bValid) || aValid <= 0 || bValid <= 0 || aValid === bValid) {
    return (
      <div className="flex flex-col items-start gap-4 py-12">
        <h1 className="text-2xl font-extrabold">Bandingkan 2 Barang</h1>
        <p className="max-w-prose text-sm text-teks-lembut">
          Pilih 2 barang yang berbeda dari katalog untuk melihat perbandingan harga grosir, progres kuota 100%, dan skema DP + COD secara berdampingan.
        </p>
        <Link href="/" className="rounded-lg bg-utama px-4 py-2 text-sm font-semibold text-white hover:bg-utama-gelap">
          Kembali ke katalog
        </Link>
      </div>
    );
  }

  let produkA = null;
  let produkB = null;
  let pesanError = null;

  try {
    const supabase = buatClientPublik();
    const { data, error } = await supabase
      .from("produk")
      .select(KOLOM_PRODUK_PUBLIK)
      .in("id", [aValid, bValid])
      .in("status_tayang", ["aktif", "kuota_tercapai"]);

    if (error) {
      pesanError = "Gagal mengambil data produk untuk perbandingan.";
    } else {
      const peta = new Map((data ?? []).map((p) => [p.id, p]));
      produkA = peta.get(aValid) ?? null;
      produkB = peta.get(bValid) ?? null;
    }
  } catch {
    pesanError = "Gagal terhubung ke database.";
  }

  if (pesanError) {
    return (
      <div className="flex flex-col items-start gap-4 py-12">
        <p role="alert" className="rounded-lg border border-bahaya bg-permukaan px-4 py-3 text-sm text-bahaya">
          {pesanError}
        </p>
        <Link href="/" className="text-sm font-semibold text-utama underline underline-offset-4">
          Kembali ke katalog
        </Link>
      </div>
    );
  }

  if (!produkA || !produkB) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Perbandingan Bahan Baku</h1>
          <p className="mt-1 text-sm text-teks-lembut">
            Bandingkan harga grosir, penghematan, progres kuota 100%, dan ketentuan DP + COD.
          </p>
        </div>
        <Link href="/" className="text-sm font-semibold text-utama underline underline-offset-4">
          Kembali ke katalog
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {[produkA, produkB].map((produk) => {
          const { target, terkumpul, hargaNormal, hargaGrosir, satuan } = hitungRingkasanKuota(produk);
          const { persen, label } = hitungKuota(produk);
          const hemat = Math.max(0, hargaNormal - hargaGrosir);

          return (
            <article key={produk.id} className="flex flex-col gap-4 rounded-2xl border border-garis bg-latar p-5">
              <img
                src={produk.foto_url || "/produk/kopi.svg"}
                alt={produk.nama}
                className="aspect-square w-full rounded-xl bg-permukaan object-cover"
              />
              <div>
                <p className="text-xs text-teks-lembut">
                  {produk.kategori || "Bahan baku"} · per {satuan}
                </p>
                <h2 className="mt-1 text-xl font-bold">
                  <Link href={`/produk/${produk.id}`} className="hover:text-utama">
                    {produk.nama}
                  </Link>
                </h2>
              </div>

              <HargaGrosir produk={produk} ukuran="detail" tampilSatuan />

              <dl className="grid grid-cols-2 gap-3 rounded-xl border border-garis bg-permukaan p-3 text-xs">
                <div>
                  <dt className="text-teks-lembut">Hemat per {satuan}</dt>
                  <dd className="font-bold text-utama">{formatRupiah(hemat)}</dd>
                </div>
                <div>
                  <dt className="text-teks-lembut">Ketentuan DP</dt>
                  <dd className="font-bold text-teks">{produk.dp_persen ?? 30}% DP (sisa COD)</dd>
                </div>
                <div>
                  <dt className="text-teks-lembut">Progres Kuota 100%</dt>
                  <dd className="font-bold text-utama">
                    {persen}% ({terkumpul}/{target})
                  </dd>
                </div>
                <div>
                  <dt className="text-teks-lembut">Ketersediaan</dt>
                  <dd className="font-bold text-teks">{label}</dd>
                </div>
              </dl>

              <p className="text-sm leading-relaxed text-teks-lembut">
                {produk.deskripsi || "Tidak ada deskripsi tambahan."}
              </p>

              <PemesananProduk produk={produk} />
            </article>
          );
        })}
      </div>
    </div>
  );
}

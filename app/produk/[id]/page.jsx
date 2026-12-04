import Link from "next/link";
import { notFound } from "next/navigation";
import PemesananProduk from "@/components/PemesananProduk";
import { formatRupiah } from "@/lib/format";
import { hitungRingkasanKuota, KOLOM_PRODUK_PUBLIK } from "@/lib/produk";
import { buatClientPublik } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanDetailProduk({ params }) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    notFound();
  }

  const idProduk = Number(id);
  if (!Number.isSafeInteger(idProduk) || idProduk <= 0) {
    notFound();
  }

  let produk = null;
  let pesanError = null;

  try {
    const supabase = buatClientPublik();
    const { data, error } = await supabase
      .from("produk")
      .select(KOLOM_PRODUK_PUBLIK)
      .eq("id", idProduk)
      .in("status_tayang", ["aktif", "kuota_tercapai"])
      .maybeSingle();

    if (error) {
      pesanError =
        "Gagal mengambil detail produk dari database. Silakan muat ulang halaman atau coba lagi nanti.";
    } else {
      produk = data;
    }
  } catch (err) {
    pesanError =
      err?.message?.startsWith("Konfigurasi Supabase")
        ? err.message
        : "Gagal terhubung ke database produk. Silakan muat ulang halaman atau coba lagi nanti.";
  }

  if (pesanError) {
    return (
      <div className="flex flex-col items-start gap-4 py-12">
        <Link href="/" className="text-sm text-teks-lembut underline underline-offset-4 hover:text-utama">
          Kembali ke katalog
        </Link>
        <p
          role="alert"
          className="max-w-prose rounded-lg border border-bahaya bg-permukaan px-4 py-3 text-sm text-bahaya"
        >
          {pesanError}
        </p>
      </div>
    );
  }

  if (!produk) {
    notFound();
  }

  const { target, terkumpul, sisaSlot, persen, hargaNormal, hargaGrosir, satuan } =
    hitungRingkasanKuota(produk);
  const adaDiskonGrosir = hargaNormal > hargaGrosir;

  return (
    <article className="grid gap-8 py-8 md:grid-cols-2 md:py-12">
      <img
        src={produk.foto_url || "/produk/kopi.svg"}
        alt={produk.nama}
        className="aspect-square w-full rounded-2xl border border-garis bg-permukaan object-cover"
      />
      <div className="flex flex-col gap-4">
        <Link href="/" className="text-sm text-teks-lembut underline underline-offset-4 hover:text-utama">
          Kembali ke katalog
        </Link>
        <div className="flex flex-wrap items-center gap-2 text-sm text-teks-lembut">
          <span>{produk.kategori || "Bahan baku"}</span>
          <span>•</span>
          <span>Satuan: {satuan}</span>
        </div>
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight">{produk.nama}</h1>

        <div className="flex flex-wrap items-baseline gap-3">
          <p className="rounded-md bg-harga-latar px-3 py-1 text-xl font-bold text-harga">
            {formatRupiah(hargaGrosir)}
            <span className="ml-1 text-sm font-semibold">/ {satuan}</span>
          </p>
          {adaDiskonGrosir && (
            <span className="text-sm text-teks-lembut line-through">
              {formatRupiah(hargaNormal)}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-2 rounded-xl border border-garis bg-permukaan p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-semibold text-utama">Progres kuota grosir: {persen}%</span>
            <span className="font-semibold text-teks">
              {sisaSlot > 0 ? `Sisa ${sisaSlot} slot` : "Kuota 100% tercapai"}
            </span>
          </div>
          <div
            className="h-2.5 w-full overflow-hidden rounded-full bg-latar"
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
            Terkumpul {terkumpul} dari target {target} {satuan} (DP {produk.dp_persen ?? 30}% untuk kunci slot, sisa pelunasan COD saat serah terima).
          </p>
        </div>

        <p className="max-w-prose leading-relaxed text-teks-lembut">
          {produk.deskripsi || "Produk bahan baku/kemasan kuliner group-buying melalui Kulakno."}
        </p>
        <PemesananProduk produk={produk} />
      </div>
    </article>
  );
}

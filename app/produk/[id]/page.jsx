import Link from "next/link";
import { notFound } from "next/navigation";
import BadgeKuota from "@/components/BadgeKuota";
import CatatDilihat from "@/components/CatatDilihat";
import FormUlasan from "@/components/FormUlasan";
import GaleriFoto from "@/components/GaleriFoto";
import HargaGrosir from "@/components/HargaGrosir";
import KartuProduk from "@/components/KartuProduk";
import PemesananProduk from "@/components/PemesananProduk";
import TombolBagikan from "@/components/TombolBagikan";
import TombolBandingkan from "@/components/TombolBandingkan";
import TombolFavorit from "@/components/TombolFavorit";
import { formatRupiah } from "@/lib/format";
import { ambilDetailProdukPublik, ambilIdProdukTerlaris } from "@/lib/katalog";
import { hitungKuota } from "@/lib/kuota";
import { ambilPengaturan } from "@/lib/pengaturan";
import { hitungRingkasanKuota, KOLOM_PRODUK_PUBLIK } from "@/lib/produk";
import { ambilSiteUrl } from "@/lib/site";
import { buatClientPublik } from "@/lib/supabase/server";
import { toko } from "@/lib/toko";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const { produk } = await ambilDetailProdukPublik(id);

  if (!produk) {
    return {
      title: `Produk tidak ditemukan — ${toko.nama}`,
      description: "Produk yang Anda cari tidak tersedia atau belum tayang di Kulakno.",
    };
  }

  const { hargaGrosir, satuan, target, terkumpul } = hitungRingkasanKuota(produk);
  const ringkasanDefault = `${produk.nama} harga grosir ${formatRupiah(hargaGrosir)}/${satuan} saat kuota 100% (${terkumpul}/${target} ${satuan}).`;
  const deskripsiMentah = String(produk.deskripsi ?? "").trim() || ringkasanDefault;
  const description =
    deskripsiMentah.length > 155 ? `${deskripsiMentah.slice(0, 152).trim()}...` : deskripsiMentah;

  const siteUrl = ambilSiteUrl();
  const urlHalaman = `${siteUrl}/produk/${produk.id}`;
  const fotoAbsolut = new URL(produk.foto_url || "/produk/kopi.svg", siteUrl).toString();
  const title = `${produk.nama} — Harga Grosir Kuota 100% | ${toko.nama}`;

  return {
    title,
    description,
    alternates: {
      canonical: `/produk/${produk.id}`,
    },
    openGraph: {
      title,
      description,
      url: urlHalaman,
      siteName: toko.nama,
      type: "website",
      images: [{ url: fotoAbsolut, alt: produk.nama }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [fotoAbsolut],
    },
  };
}

export default async function HalamanDetailProduk({ params }) {
  const { id } = await params;
  const { produk, validId, error: pesanError } = await ambilDetailProdukPublik(id);

  if (!validId) {
    notFound();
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

  let produkTerkait = [];
  let daftarFoto = [];
  let daftarUlasan = [];
  let terlarisIds = [];
  const pengaturan = await ambilPengaturan();

  try {
    const supabase = buatClientPublik();
    const [{ data: dataFoto }, { data: dataTerkait }, { data: dataUlasan }, topIds] =
      await Promise.all([
        supabase
          .from("produk_foto")
          .select("id, url, urutan")
          .eq("produk_id", produk.id)
          .order("urutan", { ascending: true })
          .order("id", { ascending: true }),
        produk.kategori
          ? supabase
              .from("produk")
              .select(KOLOM_PRODUK_PUBLIK)
              .in("status_tayang", ["aktif", "kuota_tercapai"])
              .eq("kategori", produk.kategori)
              .neq("id", produk.id)
              .order("progres_kuota", { ascending: false })
              .order("created_at", { ascending: false })
              .limit(4)
          : Promise.resolve({ data: [] }),
        supabase
          .from("ulasan")
          .select("id, nama, rating, komentar, terverifikasi_po, created_at")
          .eq("produk_id", produk.id)
          .eq("tampil", true)
          .order("created_at", { ascending: false })
          .limit(30),
        ambilIdProdukTerlaris(3),
      ]);
    daftarFoto = dataFoto ?? [];
    produkTerkait = dataTerkait ?? [];
    daftarUlasan = dataUlasan ?? [];
    terlarisIds = topIds;
  } catch {
    produkTerkait = [];
    daftarFoto = [];
    daftarUlasan = [];
    terlarisIds = [];
  }

  const totalRating = daftarUlasan.reduce((acc, u) => acc + (Number(u.rating) || 0), 0);
  const rataRating =
    daftarUlasan.length > 0 ? (totalRating / daftarUlasan.length).toFixed(1) : null;

  const setTerlaris = new Set(terlarisIds);
  const semuaFoto = [produk.foto_url, ...daftarFoto.map((f) => f.url)].filter(Boolean);

  const { target, terkumpul, satuan } = hitungRingkasanKuota(produk);
  const { persen, label: labelKuota } = hitungKuota(produk);

  return (
    <div className="py-8 md:py-12">
      <CatatDilihat produkId={produk.id} />
      <article className="grid gap-8 md:grid-cols-2">
        <GaleriFoto fotos={semuaFoto} namaProduk={produk.nama} />
        <div className="flex flex-col gap-4">
          <Link href="/" className="text-sm text-teks-lembut underline underline-offset-4 hover:text-utama">
            Kembali ke katalog
          </Link>
          <BadgeKuota produk={produk} terlaris={setTerlaris.has(produk.id)} maks={2} />
          <div className="flex flex-wrap items-center gap-2 text-sm text-teks-lembut">
            <span>{produk.kategori || "Bahan baku"}</span>
            <span>•</span>
            <span>Satuan: {satuan}</span>
          </div>
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight">{produk.nama}</h1>

          <HargaGrosir produk={produk} ukuran="detail" tampilSatuan />

          <div className="flex flex-col gap-2 rounded-xl border border-garis bg-permukaan p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-semibold text-utama">Progres kuota grosir: {persen}%</span>
              <span className="font-semibold text-teks">{labelKuota}</span>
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
          <PemesananProduk
            produk={produk}
            nomorWa={pengaturan.no_wa}
            namaToko={pengaturan.nama}
          >
            <TombolBagikan namaProduk={produk.nama} />
            <TombolBandingkan produkId={produk.id} namaProduk={produk.nama} />
            <TombolFavorit produkId={produk.id} namaProduk={produk.nama} />
          </PemesananProduk>
        </div>
      </article>

      {produkTerkait.length > 0 && (
        <section aria-labelledby="judul-terkait" className="mt-12 flex flex-col gap-4 border-t border-garis pt-8">
          <h2 id="judul-terkait" className="text-xl font-bold">
            Bahan lain yang sejenis
          </h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {produkTerkait.map((item) => (
              <KartuProduk key={item.id} produk={item} terlaris={setTerlaris.has(item.id)} />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="judul-ulasan" className="mt-12 flex flex-col gap-6 border-t border-garis pt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="judul-ulasan" className="text-xl font-bold">
            Ulasan Pembeli UMKM
          </h2>
          {rataRating ? (
            <p className="text-sm font-bold text-harga">
              ★ {rataRating} dari 5 ({daftarUlasan.length} ulasan)
            </p>
          ) : (
            <p className="text-sm text-teks-lembut">Belum ada ulasan</p>
          )}
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <FormUlasan produkId={produk.id} />

          <div className="flex flex-col gap-3">
            {daftarUlasan.length === 0 ? (
              <p className="rounded-xl border border-garis bg-permukaan p-4 text-sm text-teks-lembut">
                Belum ada ulasan untuk produk ini.
              </p>
            ) : (
              daftarUlasan.map((u) => (
                <div key={u.id} className="flex flex-col gap-1.5 rounded-xl border border-garis bg-latar p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-teks">{u.nama}</span>
                    <span className="text-xs font-bold text-harga">★ {u.rating}/5</span>
                  </div>
                  {u.terverifikasi_po && (
                    <span className="self-start rounded-full border border-utama bg-permukaan px-2 py-0.5 text-[11px] font-semibold text-utama">
                      Pembeli PO terverifikasi
                    </span>
                  )}
                  <p className="text-teks-lembut">{u.komentar}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

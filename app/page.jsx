import { redirect } from "next/navigation";
import BannerPromo from "@/components/BannerPromo";
import FilterKatalog from "@/components/FilterKatalog";
import KartuProduk from "@/components/KartuProduk";
import Paginasi, { buatUrlHalaman } from "@/components/Paginasi";
import TerakhirDilihat from "@/components/TerakhirDilihat";
import {
  ambilIdProdukTerlaris,
  ambilKatalogPublik,
  ambilRingkasanRatingProduk,
} from "@/lib/katalog";
import { ambilPengaturan } from "@/lib/pengaturan";
import { buatClientPublik } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function ambilBannerAktif() {
  try {
    const supabase = buatClientPublik();
    const { data, error } = await supabase
      .from("banner")
      .select("id, judul, teks, gambar_url, tautan")
      .eq("aktif", true)
      .order("urutan", { ascending: true })
      .order("created_at", { ascending: false });
    if (error || !Array.isArray(data)) return [];
    return data;
  } catch {
    return [];
  }
}

export default async function HalamanKatalog({ searchParams }) {
  const sp = await searchParams;
  const q = String(sp?.q ?? "").trim();
  const kategori = String(sp?.kategori ?? "").trim();
  const urut = String(sp?.urut ?? "rekomendasi").trim();
  const halamanReq = Math.max(1, Number.parseInt(String(sp?.halaman ?? "1"), 10) || 1);

  const [
    {
      daftarProduk,
      daftarKategori,
      totalProduk,
      halaman,
      totalHalaman,
      urut: urutValid,
      pesanError,
    },
    terlarisIds,
    daftarBanner,
    pengaturan,
  ] = await Promise.all([
    ambilKatalogPublik({
      q,
      kategori,
      urut,
      halaman: halamanReq,
      perHalaman: 12,
    }),
    ambilIdProdukTerlaris(3),
    ambilBannerAktif(),
    ambilPengaturan(),
  ]);
  const setTerlaris = new Set(terlarisIds);
  const petaRating = await ambilRingkasanRatingProduk(daftarProduk.map((p) => p.id));

  if (!pesanError && totalProduk > 0 && halaman > totalHalaman) {
    redirect(
      buatUrlHalaman("/", totalHalaman, {
        q,
        kategori,
        urut: urutValid !== "rekomendasi" ? urutValid : "",
      })
    );
  }

  const adaFilter = Boolean(q || kategori);

  return (
    <>
      <BannerPromo daftarBanner={daftarBanner} />
      <section className="py-10 sm:py-14">
        <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          {pengaturan.nama}
        </h1>
        <p className="mt-3 max-w-xl text-lg text-teks-lembut">{pengaturan.tagline}</p>
        <p className="mt-2 max-w-prose text-sm text-teks-lembut">
          Beli bersama UMKM kuliner Malang: harga grosir aktif saat kuota mencapai 100% dengan skema DP + COD.
        </p>
        <p className="mt-3 text-sm text-teks-lembut">{pengaturan.jam_operasional}</p>
      </section>

      <section id="katalog-kuota" aria-labelledby="judul-produk" className="flex flex-col gap-5">
        <h2 id="judul-produk" className="text-xl font-bold">
          Katalog &amp; kuota bahan baku
        </h2>
        <FilterKatalog
          actionPath="/"
          q={q}
          kategori={kategori}
          urut={urutValid}
          daftarKategori={daftarKategori}
          totalHasil={totalProduk}
        />
        {pesanError ? (
          <p
            role="alert"
            className="max-w-prose rounded-lg border border-bahaya bg-permukaan px-4 py-3 text-sm text-bahaya"
          >
            {pesanError}
          </p>
        ) : daftarProduk.length === 0 ? (
          <p className="rounded-lg border border-garis bg-permukaan px-4 py-6 text-sm text-teks-lembut">
            {adaFilter ? "Tidak ada barang yang cocok" : "Belum ada produk"}
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {daftarProduk.map((produk) => (
                <KartuProduk
                  key={produk.id}
                  produk={produk}
                  terlaris={setTerlaris.has(produk.id)}
                  ratingInfo={petaRating.get(produk.id) ?? null}
                />
              ))}
            </div>
            <Paginasi
              actionPath="/"
              halaman={halaman}
              totalHalaman={totalHalaman}
              params={{
                q,
                kategori,
                urut: urutValid !== "rekomendasi" ? urutValid : "",
              }}
            />
          </>
        )}
      </section>
      <TerakhirDilihat />
    </>
  );
}

import { redirect } from "next/navigation";
import FilterKatalog from "@/components/FilterKatalog";
import KartuProduk from "@/components/KartuProduk";
import NavDashboard from "@/components/NavDashboard";
import Paginasi, { buatUrlHalaman } from "@/components/Paginasi";
import { ambilIdProdukTerlaris, ambilKatalogPublik } from "@/lib/katalog";
import { requireRole } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanDashboardUmkm({ searchParams }) {
  const { profil } = await requireRole("umkm");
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
  ] = await Promise.all([
    ambilKatalogPublik({
      q,
      kategori,
      urut,
      halaman: halamanReq,
      perHalaman: 12,
    }),
    ambilIdProdukTerlaris(3),
  ]);
  const setTerlaris = new Set(terlarisIds);

  if (!pesanError && totalProduk > 0 && halaman > totalHalaman) {
    redirect(
      buatUrlHalaman("/umkm", totalHalaman, {
        q,
        kategori,
        urut: urutValid !== "rekomendasi" ? urutValid : "",
      })
    );
  }

  const adaFilter = Boolean(q || kategori);

  return (
    <div className="flex flex-col gap-8 py-8">
      <NavDashboard role="umkm" />
      <div>
        <h1 className="text-2xl font-extrabold">Dashboard UMKM</h1>
        <p className="mt-1 text-sm text-teks-lembut">
          Selamat datang, {profil.nama_lengkap || profil.email}. Pantau PO grup, kuota 100%, dan tagihan DP + COD Anda di sini.
        </p>
      </div>

      <section aria-labelledby="judul-katalog-umkm" className="flex flex-col gap-4">
        <h2 id="judul-katalog-umkm" className="text-xl font-bold">
          Katalog &amp; kuota bahan baku
        </h2>
        <FilterKatalog
          actionPath="/umkm"
          q={q}
          kategori={kategori}
          urut={urutValid}
          daftarKategori={daftarKategori}
          totalHasil={totalProduk}
        />
        {pesanError ? (
          <p
            role="alert"
            className="rounded-lg border border-bahaya bg-permukaan px-4 py-3 text-sm text-bahaya"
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
                <KartuProduk key={produk.id} produk={produk} terlaris={setTerlaris.has(produk.id)} />
              ))}
            </div>
            <Paginasi
              actionPath="/umkm"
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
    </div>
  );
}

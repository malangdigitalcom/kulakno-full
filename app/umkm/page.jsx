import { redirect } from "next/navigation";
import FilterKatalog from "@/components/FilterKatalog";
import KartuProduk from "@/components/KartuProduk";
import NavDashboard from "@/components/NavDashboard";
import Paginasi, { buatUrlHalaman } from "@/components/Paginasi";
import { formatRupiah } from "@/lib/format";
import { ambilIdProdukTerlaris, ambilKatalogPublik } from "@/lib/katalog";
import { hitungKuota } from "@/lib/kuota";
import { ambilPengaturan } from "@/lib/pengaturan";
import { requireRole } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanDashboardUmkm({ searchParams }) {
  const { supabase, user, profil } = await requireRole("umkm");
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
    { data: daftarPo },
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
    supabase
      .from("po_pesanan")
      .select(
        "id, kode_po, produk_id, jumlah_slot, harga_satuan, total_tagihan, nominal_dp, sisa_cod, status_pembayaran, status_po, cod_dilunasi_at, created_at, produk (id, nama, satuan, target_kuota, kuota_terkumpul, status_tayang)"
      )
      .eq("umkm_user_id", user.id)
      .order("created_at", { ascending: false }),
    ambilPengaturan(),
  ]);

  if (!pesanError && totalProduk > 0 && halaman > totalHalaman) {
    redirect(
      buatUrlHalaman("/umkm", totalHalaman, {
        q,
        kategori,
        urut: urutValid !== "rekomendasi" ? urutValid : "",
      })
    );
  }

  const setTerlaris = new Set(terlarisIds);
  const adaFilter = Boolean(q || kategori);
  const nomorWaKulakno = String(pengaturan.no_wa).replace(/\D/g, "");

  const ringkasanWa =
    (daftarPo ?? []).length > 0
      ? `Halo ${pengaturan.nama}, ini ringkasan PO saya:\n` +
        (daftarPo ?? [])
          .slice(0, 5)
          .map(
            (po) =>
              `- ${po.kode_po}: ${po.produk?.nama || "Barang"} (${po.jumlah_slot} ${po.produk?.satuan || "slot"}), Total ${formatRupiah(po.total_tagihan)}, DP ${formatRupiah(po.nominal_dp)}, Sisa COD ${formatRupiah(po.sisa_cod)}`
          )
          .join("\n")
      : "";

  return (
    <div className="flex flex-col gap-8 py-8">
      <NavDashboard role="umkm" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Dashboard UMKM</h1>
          <p className="mt-1 text-sm text-teks-lembut">
            Selamat datang, {profil.nama_lengkap || profil.email}. Pantau PO grup, kuota 100%, dan tagihan DP + COD Anda (seluruh pesanan melalui Kulakno).
          </p>
        </div>
        {ringkasanWa && (
          <a
            href={`https://wa.me/${nomorWaKulakno}?text=${encodeURIComponent(ringkasanWa)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-lg bg-utama px-4 py-2.5 text-sm font-semibold text-white hover:bg-utama-gelap"
          >
            Kirim ringkasan ke WhatsApp
          </a>
        )}
      </div>

      <section aria-labelledby="judul-po-umkm" className="flex flex-col gap-4">
        <h2 id="judul-po-umkm" className="text-xl font-bold">
          Daftar PO &amp; Status DP + COD
        </h2>
        {(daftarPo ?? []).length === 0 ? (
          <p className="rounded-xl border border-garis bg-permukaan p-5 text-sm text-teks-lembut">
            Belum ada pesanan PO. Pilih bahan baku di bawah lalu lanjut ke keranjang dan checkout DP.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-garis">
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead className="bg-permukaan text-teks-lembut">
                <tr>
                  <th className="px-4 py-3 font-semibold">Kode PO</th>
                  <th className="px-4 py-3 font-semibold">Barang (Kulakno)</th>
                  <th className="px-4 py-3 font-semibold">Slot</th>
                  <th className="px-4 py-3 font-semibold">Progres Kuota 100%</th>
                  <th className="px-4 py-3 font-semibold">Status PO</th>
                  <th className="px-4 py-3 font-semibold">DP &amp; Sisa COD</th>
                </tr>
              </thead>
              <tbody>
                {(daftarPo ?? []).map((po) => {
                  const kuota = po.produk ? hitungKuota(po.produk) : { persen: 0, label: "-" };
                  const lunasCod = po.status_pembayaran === "lunas_cod";
                  return (
                    <tr key={po.id} className="border-t border-garis align-top">
                      <td className="px-4 py-3 font-bold text-teks">{po.kode_po}</td>
                      <td className="px-4 py-3 font-semibold">{po.produk?.nama || `Produk #${po.produk_id}`}</td>
                      <td className="px-4 py-3">
                        {po.jumlah_slot} {po.produk?.satuan || "slot"}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-utama">{kuota.persen}%</span>
                        <p className="text-xs text-teks-lembut">{kuota.label}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex rounded-full border border-garis bg-permukaan px-2.5 py-0.5 text-xs font-semibold">
                          {po.status_po}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <p>
                          DP ({po.status_pembayaran}):{" "}
                          <strong className="text-utama">{formatRupiah(po.nominal_dp)}</strong>
                        </p>
                        <p>
                          Sisa COD:{" "}
                          <strong className="text-harga">
                            {lunasCod ? "Lunas COD" : formatRupiah(po.sisa_cod)}
                          </strong>
                        </p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="judul-katalog-umkm" className="flex flex-col gap-4 border-t border-garis pt-6">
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

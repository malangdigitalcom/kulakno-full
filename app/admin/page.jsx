import NavAdmin from "@/components/NavAdmin";
import TabelKelolaProduk from "@/components/TabelKelolaProduk";
import { formatRupiah } from "@/lib/format";
import { KOLOM_PRODUK_KELOLA } from "@/lib/produk";
import { requireRole } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanAdmin() {
  const { supabase } = await requireRole("admin");

  let daftarProduk = [];
  let daftarPo = [];
  let jumlahSupplierMenunggu = 0;
  let topKlikWa = [];
  let pesanError = null;

  try {
    const [resProduk, resPo, resSupplier, resTopKlik] = await Promise.all([
      supabase
        .from("produk")
        .select(KOLOM_PRODUK_KELOLA)
        .order("urutan", { ascending: true })
        .order("created_at", { ascending: false }),
      supabase
        .from("po_pesanan")
        .select("id, produk_id, nominal_dp, sisa_cod, status_pembayaran, status_po"),
      supabase
        .from("profil_supplier")
        .select("id", { count: "exact", head: true })
        .eq("status_verifikasi", "menunggu"),
      supabase.rpc("top_klik_wa", { p_limit: 5 }),
    ]);

    if (resProduk.error) {
      pesanError = "Gagal mengambil ringkasan operasional dari database. Silakan muat ulang halaman.";
    } else {
      daftarProduk = resProduk.data ?? [];
      daftarPo = resPo.data ?? [];
      jumlahSupplierMenunggu = resSupplier.count ?? 0;
      if (!resTopKlik.error && Array.isArray(resTopKlik.data)) {
        topKlikWa = resTopKlik.data;
      }
    }
  } catch {
    pesanError = "Gagal terhubung ke database operasional.";
  }

  const perStatusTayang = {
    aktif: 0,
    menunggu_izin: 0,
    nonaktif: 0,
    kuota_tercapai: 0,
  };
  let totalTerkumpul = 0;
  let totalTarget = 0;
  const perKategori = new Map();

  for (const p of daftarProduk) {
    if (perStatusTayang[p.status_tayang] !== undefined) {
      perStatusTayang[p.status_tayang] += 1;
    }
    totalTerkumpul += Number(p.kuota_terkumpul ?? 0);
    totalTarget += Number(p.target_kuota ?? 0);

    const kat = p.kategori || "Tanpa kategori";
    perKategori.set(kat, (perKategori.get(kat) ?? 0) + 1);
  }

  const jumlahPoPerProduk = {};
  const poPerStatus = {};
  let totalDpTerkonfirmasi = 0;
  let totalCodBelumLunas = 0;

  for (const po of daftarPo) {
    if (po.produk_id) {
      jumlahPoPerProduk[po.produk_id] = (jumlahPoPerProduk[po.produk_id] ?? 0) + 1;
    }
    const stPo = po.status_po || "menunggu_kuota";
    poPerStatus[stPo] = (poPerStatus[stPo] ?? 0) + 1;

    if (po.status_pembayaran !== "batal") {
      totalDpTerkonfirmasi += Number(po.nominal_dp ?? 0);
    }
    if (po.status_pembayaran === "dp_lunas_simulasi") {
      totalCodBelumLunas += Number(po.sisa_cod ?? 0);
    }
  }

  const daftarKategoriStat = Array.from(perKategori.entries()).sort((a, b) => b[1] - a[1]);
  const maksKategori = daftarKategoriStat[0]?.[1] ?? 1;

  return (
    <div className="flex flex-col gap-8 py-8">
      <NavAdmin />
      <div>
        <h1 className="text-2xl font-extrabold">Ringkasan Operasional Kulakno</h1>
        <p className="mt-1 text-sm text-teks-lembut">
          Pantau total produk, status tayang, progres kuota 100%, PO, simulasi DP, sisa COD, dan verifikasi supplier.
        </p>
      </div>

      {pesanError ? (
        <p role="alert" className="rounded-lg border border-bahaya bg-permukaan px-4 py-3 text-sm text-bahaya">
          {pesanError}
        </p>
      ) : (
        <>
          <section aria-label="Metrik utama" className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-2xl border border-garis bg-permukaan p-4">
              <p className="text-xs text-teks-lembut">Total produk</p>
              <p className="mt-1 text-2xl font-extrabold text-teks">{daftarProduk.length}</p>
              <p className="mt-1 text-xs text-teks-lembut">
                Aktif: {perStatusTayang.aktif} · Menunggu: {perStatusTayang.menunggu_izin} · Kuota 100%:{" "}
                {perStatusTayang.kuota_tercapai} · Nonaktif: {perStatusTayang.nonaktif}
              </p>
            </div>

            <div className="rounded-2xl border border-garis bg-permukaan p-4">
              <p className="text-xs text-teks-lembut">Slot kuota terkumpul</p>
              <p className="mt-1 text-2xl font-extrabold text-utama">
                {totalTerkumpul} / {totalTarget}
              </p>
              <p className="mt-1 text-xs text-teks-lembut">
                {totalTarget > 0 ? Math.round((totalTerkumpul / totalTarget) * 100) : 0}% akumulasi target
              </p>
            </div>

            <div className="rounded-2xl border border-garis bg-permukaan p-4">
              <p className="text-xs text-teks-lembut">Total DP terkonfirmasi</p>
              <p className="mt-1 text-xl font-extrabold text-utama">
                {formatRupiah(totalDpTerkonfirmasi)}
              </p>
              <p className="mt-1 text-xs text-teks-lembut">
                Sisa COD belum lunas: <strong className="text-harga">{formatRupiah(totalCodBelumLunas)}</strong>
              </p>
            </div>

            <div className="rounded-2xl border border-garis bg-permukaan p-4">
              <p className="text-xs text-teks-lembut">Supplier menunggu verifikasi</p>
              <p className="mt-1 text-2xl font-extrabold text-harga">{jumlahSupplierMenunggu}</p>
              <p className="mt-1 text-xs text-teks-lembut">Total PO tercatat: {daftarPo.length}</p>
            </div>
          </section>

          <section className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-garis bg-latar p-5">
              <h2 className="text-base font-bold">Jumlah produk per kategori</h2>
              {daftarKategoriStat.length === 0 ? (
                <p className="mt-3 text-sm text-teks-lembut">Belum ada data kategori.</p>
              ) : (
                <div className="mt-4 flex flex-col gap-3">
                  {daftarKategoriStat.map(([namaKategori, jumlah]) => {
                    const lebar = Math.max(8, Math.round((jumlah / maksKategori) * 100));
                    return (
                      <div key={namaKategori} className="flex flex-col gap-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-teks">{namaKategori}</span>
                          <span className="text-teks-lembut">{jumlah} produk</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-permukaan">
                          <div className="h-full rounded-full bg-utama" style={{ width: `${lebar}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-garis bg-latar p-5">
              <h2 className="text-base font-bold">Jumlah PO per status</h2>
              {Object.keys(poPerStatus).length === 0 ? (
                <p className="mt-3 text-sm text-teks-lembut">Belum ada pesanan PO.</p>
              ) : (
                <ul className="mt-4 flex flex-col gap-2 text-sm">
                  {Object.entries(poPerStatus).map(([status, jumlah]) => (
                    <li
                      key={status}
                      className="flex items-center justify-between rounded-lg border border-garis bg-permukaan px-3 py-2"
                    >
                      <span className="font-medium text-teks">{status}</span>
                      <span className="font-bold text-utama">{jumlah} PO</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-garis bg-latar p-5 md:col-span-2">
              <h2 className="text-base font-bold">5 Produk Paling Diminati</h2>
              <p className="mt-0.5 text-xs text-teks-lembut">
                Berdasarkan jumlah klik tombol Pesan via WhatsApp.
              </p>
              {topKlikWa.length === 0 ? (
                <p className="mt-3 text-sm text-teks-lembut">Belum ada data klik</p>
              ) : (
                <ol className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                  {topKlikWa.map((item, idx) => (
                    <li
                      key={item.produk_id}
                      className="flex flex-col justify-between gap-2 rounded-xl border border-garis bg-permukaan p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-utama text-xs font-bold text-white">
                          {idx + 1}
                        </span>
                        <span className="text-xs font-bold text-utama">
                          {Number(item.total_klik ?? 0)} klik
                        </span>
                      </div>
                      <p className="line-clamp-2 text-sm font-semibold text-teks">{item.nama}</p>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </section>
        </>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">Daftar Barang &amp; Kuota</h2>
        <TabelKelolaProduk
          daftarProduk={daftarProduk}
          mode="admin"
          jumlahPoPerProduk={jumlahPoPerProduk}
          pesanError={pesanError}
        />
      </section>
    </div>
  );
}

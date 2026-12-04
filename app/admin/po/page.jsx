import KelolaPoClient from "@/app/admin/po/KelolaPoClient";
import NavAdmin from "@/components/NavAdmin";
import Tombol from "@/components/Tombol";
import { STATUS_PO_VALID } from "@/lib/po";
import { buatClientAdmin } from "@/lib/supabase/admin";
import { requireRole } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanPoAdmin({ searchParams }) {
  const { supabase } = await requireRole("admin");
  const sp = await searchParams;
  const statusFilter = String(sp?.status_po ?? "").trim();
  const kuotaFilter = String(sp?.kuota ?? "").trim();
  const pembayaranFilter = String(sp?.pembayaran ?? "").trim();

  let query = supabase
    .from("po_pesanan")
    .select(
      "id, kode_po, umkm_user_id, jumlah_slot, total_tagihan, nominal_dp, sisa_cod, status_pembayaran, status_po, cod_dilunasi_at, created_at, produk (id, nama, satuan, target_kuota, kuota_terkumpul)"
    )
    .order("created_at", { ascending: false });

  if (statusFilter && STATUS_PO_VALID.includes(statusFilter)) {
    query = query.eq("status_po", statusFilter);
  }
  if (pembayaranFilter === "cod_belum_lunas") {
    query = query.eq("status_pembayaran", "dp_lunas_simulasi");
  } else if (pembayaranFilter === "lunas_cod") {
    query = query.eq("status_pembayaran", "lunas_cod");
  }

  const { data: rowsPo, error } = await query;
  let daftarPo = rowsPo ?? [];

  if (kuotaFilter === "100") {
    daftarPo = daftarPo.filter(
      (po) =>
        Number(po.produk?.target_kuota ?? 0) > 0 &&
        Number(po.produk?.kuota_terkumpul ?? 0) >= Number(po.produk?.target_kuota ?? 1)
    );
  } else if (kuotaFilter === "belum") {
    daftarPo = daftarPo.filter(
      (po) =>
        Number(po.produk?.kuota_terkumpul ?? 0) < Number(po.produk?.target_kuota ?? 1)
    );
  }

  const petaUmkm = new Map();
  const umkmIds = Array.from(new Set(daftarPo.map((p) => p.umkm_user_id).filter(Boolean)));
  if (umkmIds.length > 0) {
    try {
      const supabaseAdmin = buatClientAdmin();
      const { data: umkmRows } = await supabaseAdmin
        .from("profil_umkm")
        .select("user_id, nama_usaha, no_wa")
        .in("user_id", umkmIds);
      for (const u of umkmRows ?? []) {
        petaUmkm.set(u.user_id, u);
      }
    } catch {
      // Abaikan jika gagal mengambil detail nama UMKM.
    }
  }

  const daftarPoDenganUmkm = daftarPo.map((po) => {
    const info = petaUmkm.get(po.umkm_user_id);
    return {
      ...po,
      namaUmkm: info?.nama_usaha || "-",
      waUmkm: info?.no_wa || "",
    };
  });

  return (
    <div className="flex flex-col gap-6 py-8">
      <NavAdmin />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Daftar PO &amp; Pelunasan COD</h1>
          <p className="mt-1 text-sm text-teks-lembut">
            Kelola status PO kolektif, pantau kuota 100%, dan catat pelunasan COD saat serah terima barang.
          </p>
        </div>
        <a
          href="/admin/ekspor/po"
          download
          className="inline-flex items-center justify-center rounded-lg border border-garis bg-latar px-3.5 py-2 text-sm font-semibold text-teks hover:border-utama hover:text-utama"
        >
          Ekspor CSV
        </a>
      </div>

      <form action="/admin/po" method="get" className="flex flex-wrap items-end gap-3 rounded-2xl border border-garis bg-permukaan p-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="filter-status-po" className="text-xs font-semibold text-teks-lembut">
            Status PO
          </label>
          <select
            id="filter-status-po"
            name="status_po"
            defaultValue={statusFilter}
            className="h-10 rounded-lg border border-garis bg-latar px-3 text-sm text-teks"
          >
            <option value="">Semua status PO</option>
            {STATUS_PO_VALID.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="filter-kuota-po" className="text-xs font-semibold text-teks-lembut">
            Kuota 100%
          </label>
          <select
            id="filter-kuota-po"
            name="kuota"
            defaultValue={kuotaFilter}
            className="h-10 rounded-lg border border-garis bg-latar px-3 text-sm text-teks"
          >
            <option value="">Semua kuota</option>
            <option value="100">Kuota sudah 100%</option>
            <option value="belum">Belum 100%</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="filter-pembayaran-po" className="text-xs font-semibold text-teks-lembut">
            Status Pembayaran
          </label>
          <select
            id="filter-pembayaran-po"
            name="pembayaran"
            defaultValue={pembayaranFilter}
            className="h-10 rounded-lg border border-garis bg-latar px-3 text-sm text-teks"
          >
            <option value="">Semua pembayaran</option>
            <option value="cod_belum_lunas">COD belum lunas</option>
            <option value="lunas_cod">Sudah lunas COD</option>
          </select>
        </div>

        <Tombol type="submit">Filter</Tombol>
      </form>

      {error ? (
        <p role="alert" className="rounded-lg border border-bahaya bg-permukaan px-4 py-3 text-sm text-bahaya">
          Gagal mengambil daftar PO dari database.
        </p>
      ) : (
        <KelolaPoClient daftarPo={daftarPoDenganUmkm} />
      )}
    </div>
  );
}

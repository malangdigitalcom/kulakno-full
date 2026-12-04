import NavAdmin from "@/components/NavAdmin";
import { formatRupiah } from "@/lib/format";
import { requireRole } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanPoAdmin() {
  const { supabase } = await requireRole("admin");

  const { data: daftarPo, error } = await supabase
    .from("po_pesanan")
    .select(
      "id, kode_po, jumlah_slot, total_tagihan, nominal_dp, sisa_cod, status_pembayaran, status_po, cod_dilunasi_at, created_at, produk (nama, satuan)"
    )
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-col gap-6 py-8">
      <NavAdmin />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Daftar PO &amp; Pelunasan COD</h1>
          <p className="mt-1 text-sm text-teks-lembut">
            Rekap pesanan kolektif UMKM, nominal simulasi DP, dan sisa pelunasan COD.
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

      {error ? (
        <p role="alert" className="rounded-lg border border-bahaya bg-permukaan px-4 py-3 text-sm text-bahaya">
          Gagal mengambil daftar PO dari database.
        </p>
      ) : (daftarPo ?? []).length === 0 ? (
        <p className="rounded-xl border border-garis bg-permukaan p-5 text-sm text-teks-lembut">
          Belum ada pesanan PO.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-garis">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-permukaan text-teks-lembut">
              <tr>
                <th className="px-4 py-3 font-semibold">Kode PO</th>
                <th className="px-4 py-3 font-semibold">Barang</th>
                <th className="px-4 py-3 font-semibold">Slot</th>
                <th className="px-4 py-3 font-semibold">Total / DP / Sisa COD</th>
                <th className="px-4 py-3 font-semibold">Status Pembayaran</th>
                <th className="px-4 py-3 font-semibold">Status PO</th>
              </tr>
            </thead>
            <tbody>
              {(daftarPo ?? []).map((po) => (
                <tr key={po.id} className="border-t border-garis align-top">
                  <td className="px-4 py-3 font-bold">{po.kode_po}</td>
                  <td className="px-4 py-3 font-semibold">{po.produk?.nama ?? "-"}</td>
                  <td className="px-4 py-3">
                    {po.jumlah_slot} {po.produk?.satuan ?? "slot"}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <p>Total: {formatRupiah(po.total_tagihan)}</p>
                    <p className="text-utama">DP: {formatRupiah(po.nominal_dp)}</p>
                    <p className="text-harga">COD: {formatRupiah(po.sisa_cod)}</p>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">{po.status_pembayaran}</td>
                  <td className="px-4 py-3 text-xs font-semibold">{po.status_po}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

import { redirect } from "next/navigation";
import CariKelola from "@/components/CariKelola";
import NavAdmin from "@/components/NavAdmin";
import Paginasi, { buatUrlHalaman } from "@/components/Paginasi";
import TabelKelolaProduk from "@/components/TabelKelolaProduk";
import { ambilProdukKelola } from "@/lib/katalog";
import { requireRole } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanKelolaProdukAdmin({ searchParams }) {
  const { supabase } = await requireRole("admin");
  const sp = await searchParams;
  const q = String(sp?.q ?? "").trim();
  const halamanReq = Math.max(1, Number.parseInt(String(sp?.halaman ?? "1"), 10) || 1);

  const [{ daftarProduk, totalProduk, halaman, totalHalaman, pesanError }, { data: dataPo }] =
    await Promise.all([
      ambilProdukKelola({ supabase, q, halaman: halamanReq, perHalaman: 10 }),
      supabase.from("po_pesanan").select("produk_id"),
    ]);

  if (!pesanError && totalProduk > 0 && halaman > totalHalaman) {
    redirect(buatUrlHalaman("/admin/produk", totalHalaman, { q }));
  }

  const jumlahPoPerProduk = {};
  for (const row of dataPo ?? []) {
    if (row.produk_id) {
      jumlahPoPerProduk[row.produk_id] = (jumlahPoPerProduk[row.produk_id] ?? 0) + 1;
    }
  }

  return (
    <div className="flex flex-col gap-6 py-8">
      <NavAdmin />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Kontrol Izin Tayang Barang</h1>
          <p className="mt-1 text-sm text-teks-lembut">
            Setujui tayang, aktifkan, atau nonaktifkan barang pasokan supplier tanpa menambah barang baru atas nama supplier.
          </p>
        </div>
        <a
          href="/admin/ekspor/produk"
          download
          className="inline-flex items-center justify-center rounded-lg border border-garis bg-latar px-3.5 py-2 text-sm font-semibold text-teks hover:border-utama hover:text-utama"
        >
          Ekspor CSV
        </a>
      </div>
      <CariKelola actionPath="/admin/produk" q={q} totalHasil={totalProduk} />
      <TabelKelolaProduk
        daftarProduk={daftarProduk}
        mode="admin"
        jumlahPoPerProduk={jumlahPoPerProduk}
        pesanError={pesanError}
      />
      <Paginasi
        actionPath="/admin/produk"
        halaman={halaman}
        totalHalaman={totalHalaman}
        params={{ q }}
      />
    </div>
  );
}

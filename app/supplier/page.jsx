import { redirect } from "next/navigation";
import CariKelola from "@/components/CariKelola";
import NavDashboard from "@/components/NavDashboard";
import Paginasi, { buatUrlHalaman } from "@/components/Paginasi";
import TabelKelolaProduk from "@/components/TabelKelolaProduk";
import Tombol from "@/components/Tombol";
import { ambilProdukKelola } from "@/lib/katalog";
import { requireRole } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanDashboardSupplier({ searchParams }) {
  const { supabase, profil, supplier } = await requireRole("supplier");
  const sp = await searchParams;
  const q = String(sp?.q ?? "").trim();
  const halamanReq = Math.max(1, Number.parseInt(String(sp?.halaman ?? "1"), 10) || 1);

  let daftarProduk = [];
  let totalProduk = 0;
  let halaman = halamanReq;
  let totalHalaman = 1;
  let pesanError = null;

  if (supplier?.id) {
    const hasil = await ambilProdukKelola({
      supabase,
      supplierId: supplier.id,
      q,
      halaman: halamanReq,
      perHalaman: 10,
    });
    daftarProduk = hasil.daftarProduk;
    totalProduk = hasil.totalProduk;
    halaman = hasil.halaman;
    totalHalaman = hasil.totalHalaman;
    pesanError = hasil.pesanError;

    if (!pesanError && totalProduk > 0 && halaman > totalHalaman) {
      redirect(buatUrlHalaman("/supplier", totalHalaman, { q }));
    }
  }

  const bolehTambah =
    supplier?.status_verifikasi === "terverifikasi" && supplier?.izin_upload === true;

  return (
    <div className="flex flex-col gap-6 py-8">
      <NavDashboard role="supplier" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Barang Pasokan Saya</h1>
          <p className="mt-1 text-sm text-teks-lembut">
            Mitra: {supplier?.nama_usaha || profil.nama_lengkap || profil.email} · Status:{" "}
            <strong className="text-teks">{supplier?.status_verifikasi || "menunggu"}</strong>
          </p>
        </div>
        {bolehTambah && <Tombol href="/supplier/produk/baru">Tambah barang</Tombol>}
      </div>

      {!bolehTambah && (
        <p className="rounded-lg border border-garis bg-permukaan px-4 py-3 text-sm text-teks-lembut">
          {supplier?.status_verifikasi === "terverifikasi"
            ? "Izin upload barang sedang dinonaktifkan oleh Admin Kulakno."
            : "Akun supplier Anda menunggu verifikasi dan izin upload dari Admin Kulakno."}
        </p>
      )}

      {supplier?.id && (
        <CariKelola actionPath="/supplier" q={q} totalHasil={totalProduk} />
      )}

      <TabelKelolaProduk
        daftarProduk={daftarProduk}
        mode="supplier"
        pesanError={pesanError}
      />

      <Paginasi
        actionPath="/supplier"
        halaman={halaman}
        totalHalaman={totalHalaman}
        params={{ q }}
      />
    </div>
  );
}

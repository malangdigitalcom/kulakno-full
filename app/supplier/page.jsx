import NavDashboard from "@/components/NavDashboard";
import TabelKelolaProduk from "@/components/TabelKelolaProduk";
import Tombol from "@/components/Tombol";
import { KOLOM_PRODUK_KELOLA } from "@/lib/produk";
import { requireRole } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanDashboardSupplier() {
  const { supabase, profil, supplier } = await requireRole("supplier");

  let daftarProduk = [];
  let pesanError = null;

  if (supplier?.id) {
    const { data, error } = await supabase
      .from("produk")
      .select(KOLOM_PRODUK_KELOLA)
      .eq("supplier_id", supplier.id)
      .order("created_at", { ascending: false });

    if (error) {
      pesanError = "Gagal mengambil daftar barang Anda dari database. Silakan muat ulang halaman.";
    } else {
      daftarProduk = data ?? [];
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

      <TabelKelolaProduk
        daftarProduk={daftarProduk}
        mode="supplier"
        pesanError={pesanError}
      />
    </div>
  );
}

import Link from "next/link";
import FormProduk from "@/components/FormProduk";
import NavDashboard from "@/components/NavDashboard";
import { tambahProduk } from "@/app/supplier/actions";
import { ambilDaftarKategori } from "@/lib/katalog";
import { requireRole } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanTambahBarangSupplier() {
  const { supplier } = await requireRole("supplier");
  const daftarKategori = (await ambilDaftarKategori()).map((k) => k.nama);
  const bolehTambah =
    supplier?.status_verifikasi === "terverifikasi" && supplier?.izin_upload === true;

  return (
    <div className="flex flex-col gap-6 py-8">
      <NavDashboard role="supplier" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Tambah barang group-buying</h1>
          <p className="mt-1 text-sm text-teks-lembut">
            Barang baru akan berstatus menunggu izin tayang dari Admin Kulakno.
          </p>
        </div>
        <Link href="/supplier" className="text-sm text-teks-lembut underline underline-offset-4 hover:text-utama">
          Kembali ke daftar
        </Link>
      </div>

      {!bolehTambah ? (
        <p role="alert" className="rounded-lg border border-bahaya bg-permukaan px-4 py-3 text-sm text-bahaya">
          Anda belum dapat menambah barang karena akun supplier belum terverifikasi atau izin upload dinonaktifkan.
        </p>
      ) : (
        <FormProduk
          daftarKategori={daftarKategori}
          action={tambahProduk}
          labelTombol="Simpan barang"
          batalHref="/supplier"
        />
      )}
    </div>
  );
}

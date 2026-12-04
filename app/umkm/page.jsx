import Link from "next/link";
import NavDashboard from "@/components/NavDashboard";
import { requireRole } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanDashboardUmkm() {
  const { profil } = await requireRole("umkm");

  return (
    <div className="flex flex-col gap-6 py-8">
      <NavDashboard role="umkm" />
      <div>
        <h1 className="text-2xl font-extrabold">Dashboard UMKM</h1>
        <p className="mt-1 text-sm text-teks-lembut">
          Selamat datang, {profil.nama_lengkap || profil.email}. Pantau PO grup, kuota 100%, dan tagihan DP + COD Anda di sini.
        </p>
      </div>
      <div className="rounded-xl border border-garis bg-permukaan p-5 text-sm text-teks-lembut">
        <p>Belum ada pesanan PO.</p>
        <Link href="/#katalog-kuota" className="mt-2 inline-block font-semibold text-utama underline underline-offset-4">
          Lihat katalog &amp; kuota bahan baku
        </Link>
      </div>
    </div>
  );
}

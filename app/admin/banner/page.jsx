import KelolaBannerClient from "@/app/admin/banner/KelolaBannerClient";
import NavAdmin from "@/components/NavAdmin";
import { requireRole } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanBannerAdmin() {
  const { supabase } = await requireRole("admin");

  let daftarBanner = [];
  let pesanError = null;

  try {
    const { data, error } = await supabase
      .from("banner")
      .select("id, judul, teks, gambar_url, tautan, aktif, urutan, created_at")
      .order("urutan", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      pesanError = "Gagal memuat data banner. Pastikan blok SQL -- US-42 sudah dijalankan.";
    } else {
      daftarBanner = data ?? [];
    }
  } catch {
    pesanError = "Gagal terhubung ke database.";
  }

  return (
    <div className="flex flex-col gap-6 py-8">
      <NavAdmin />
      <div>
        <h1 className="text-2xl font-extrabold">Kelola Banner Promo</h1>
        <p className="mt-1 text-sm text-teks-lembut">
          Atur banner pengumuman atau promo harga grosir yang ditampilkan di beranda Kulakno.
        </p>
      </div>
      {pesanError ? (
        <p role="alert" className="rounded-lg border border-bahaya bg-permukaan px-4 py-3 text-sm text-bahaya">
          {pesanError}
        </p>
      ) : (
        <KelolaBannerClient daftarBanner={daftarBanner} />
      )}
    </div>
  );
}

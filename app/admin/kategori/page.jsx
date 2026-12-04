import KelolaKategoriClient from "@/app/admin/kategori/KelolaKategoriClient";
import NavAdmin from "@/components/NavAdmin";
import { requireRole } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanKategoriAdmin() {
  const { supabase } = await requireRole("admin");

  let daftarKategori = [];
  let pesanError = null;

  try {
    const [{ data: dataKat, error: errKat }, { data: dataProduk }] = await Promise.all([
      supabase.from("kategori").select("id, nama, slug, urutan").order("urutan").order("nama"),
      supabase.from("produk").select("kategori"),
    ]);

    if (errKat) {
      pesanError = "Gagal memuat tabel kategori. Pastikan blok SQL -- US-31 sudah dijalankan.";
    } else {
      const hitung = new Map();
      for (const p of dataProduk ?? []) {
        if (p?.kategori) {
          hitung.set(p.kategori, (hitung.get(p.kategori) ?? 0) + 1);
        }
      }
      daftarKategori = (dataKat ?? []).map((k) => ({
        ...k,
        jumlahProduk: hitung.get(k.nama) ?? 0,
      }));
    }
  } catch {
    pesanError = "Gagal terhubung ke database.";
  }

  return (
    <div className="flex flex-col gap-6 py-8">
      <NavAdmin />
      <div>
        <h1 className="text-2xl font-extrabold">Kelola Kategori</h1>
        <p className="mt-1 text-sm text-teks-lembut">
          Kategori di sini dipakai pada katalog publik, filter pencarian, dan formulir barang supplier.
        </p>
      </div>
      {pesanError ? (
        <p role="alert" className="rounded-lg border border-bahaya bg-permukaan px-4 py-3 text-sm text-bahaya">
          {pesanError}
        </p>
      ) : (
        <KelolaKategoriClient daftarKategori={daftarKategori} />
      )}
    </div>
  );
}

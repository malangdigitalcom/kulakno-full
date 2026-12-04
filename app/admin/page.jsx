import NavAdmin from "@/components/NavAdmin";
import TabelKelolaProduk from "@/components/TabelKelolaProduk";
import { KOLOM_PRODUK_KELOLA } from "@/lib/produk";
import { requireRole } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanAdmin() {
  const { supabase } = await requireRole("admin");

  let daftarProduk = [];
  const jumlahPoPerProduk = {};
  let pesanError = null;

  const [{ data: dataProduk, error: errorProduk }, { data: dataPo }] = await Promise.all([
    supabase
      .from("produk")
      .select(KOLOM_PRODUK_KELOLA)
      .order("urutan", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase.from("po_pesanan").select("produk_id"),
  ]);

  if (errorProduk) {
    pesanError = "Gagal mengambil daftar produk dari database. Silakan muat ulang halaman.";
  } else {
    daftarProduk = dataProduk ?? [];
  }

  for (const row of dataPo ?? []) {
    if (row.produk_id) {
      jumlahPoPerProduk[row.produk_id] = (jumlahPoPerProduk[row.produk_id] ?? 0) + 1;
    }
  }

  return (
    <div className="flex flex-col gap-6 py-8">
      <NavAdmin />
      <div>
        <h1 className="text-2xl font-extrabold">Pemantauan Barang &amp; Kuota</h1>
        <p className="mt-1 text-sm text-teks-lembut">
          Admin memantau seluruh barang pasokan supplier, progres kuota 100%, dan PO terkait (penambahan barang baru hanya dilakukan oleh Supplier).
        </p>
      </div>
      <TabelKelolaProduk
        daftarProduk={daftarProduk}
        mode="admin"
        jumlahPoPerProduk={jumlahPoPerProduk}
        pesanError={pesanError}
      />
    </div>
  );
}

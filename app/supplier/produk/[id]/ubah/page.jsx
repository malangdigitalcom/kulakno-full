import Link from "next/link";
import { notFound } from "next/navigation";
import FormProduk from "@/components/FormProduk";
import NavDashboard from "@/components/NavDashboard";
import { ubahProduk } from "@/app/supplier/actions";
import { ambilDaftarKategori } from "@/lib/katalog";
import { KOLOM_PRODUK_KELOLA } from "@/lib/produk";
import { requireRole } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanUbahBarangSupplier({ params }) {
  const { supabase, supplier } = await requireRole("supplier");
  const daftarKategori = (await ambilDaftarKategori()).map((k) => k.nama);
  const { id } = await params;

  if (!/^\d+$/.test(id) || !supplier?.id) {
    notFound();
  }

  const idProduk = Number(id);
  const { data: produk } = await supabase
    .from("produk")
    .select(KOLOM_PRODUK_KELOLA)
    .eq("id", idProduk)
    .eq("supplier_id", supplier.id)
    .maybeSingle();

  if (!produk) {
    notFound();
  }

  let fotoTambahanAwal = [];
  try {
    const { data: dataFoto } = await supabase
      .from("produk_foto")
      .select("url")
      .eq("produk_id", produk.id)
      .order("urutan", { ascending: true })
      .order("id", { ascending: true });
    fotoTambahanAwal = (dataFoto ?? []).map((f) => f.url).filter(Boolean);
  } catch {
    fotoTambahanAwal = [];
  }

  const bolehUbah =
    supplier.status_verifikasi === "terverifikasi" && supplier.izin_upload === true;
  const ubahDenganId = ubahProduk.bind(null, produk.id);
  const terkunci = produk.status_tayang === "kuota_tercapai";

  return (
    <div className="flex flex-col gap-6 py-8">
      <NavDashboard role="supplier" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Ubah barang</h1>
          {terkunci && (
            <p className="mt-1 text-sm text-harga">
              Kuota barang sudah 100%: harga dan target kuota dikunci, hanya deskripsi dan foto yang dapat diubah.
            </p>
          )}
        </div>
        <Link href="/supplier" className="text-sm text-teks-lembut underline underline-offset-4 hover:text-utama">
          Kembali ke daftar
        </Link>
      </div>

      {!bolehUbah ? (
        <p role="alert" className="rounded-lg border border-bahaya bg-permukaan px-4 py-3 text-sm text-bahaya">
          Anda belum dapat mengubah barang karena akun supplier belum terverifikasi atau izin upload dinonaktifkan.
        </p>
      ) : (
        <FormProduk
          produk={produk}
          fotoTambahanAwal={fotoTambahanAwal}
          daftarKategori={daftarKategori}
          action={ubahDenganId}
          labelTombol="Simpan perubahan"
          batalHref="/supplier"
          mode="ubah"
          kunciHargaDanTarget={terkunci}
        />
      )}
    </div>
  );
}

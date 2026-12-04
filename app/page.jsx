import KartuProduk from "@/components/KartuProduk";
import { buatClientServer } from "@/lib/supabase/server";
import { toko } from "@/lib/toko";

export const dynamic = "force-dynamic";

export default async function HalamanKatalog() {
  let daftarProduk = [];
  let pesanError = null;

  try {
    const supabase = buatClientServer();
    const { data, error } = await supabase
      .from("produk")
      .select("id, nama, harga, foto_url, kategori, created_at")
      .order("created_at", { ascending: false })
      .order("id", { ascending: true });

    if (error) {
      pesanError =
        "Gagal mengambil daftar produk dari database. Silakan muat ulang halaman atau coba lagi nanti.";
    } else {
      daftarProduk = data ?? [];
    }
  } catch (err) {
    pesanError =
      err?.message?.startsWith("Konfigurasi Supabase")
        ? err.message
        : "Gagal terhubung ke database produk. Silakan muat ulang halaman atau coba lagi nanti.";
  }

  return (
    <>
      <section className="py-10 sm:py-14">
        <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          {toko.nama}
        </h1>
        <p className="mt-3 max-w-xl text-lg text-teks-lembut">{toko.tagline}</p>
        <p className="mt-4 text-sm text-teks-lembut">{toko.jamBuka}</p>
      </section>

      <section aria-labelledby="judul-produk" className="flex flex-col gap-5">
        <h2 id="judul-produk" className="text-xl font-bold">
          Produk kami
        </h2>
        {pesanError ? (
          <p
            role="alert"
            className="max-w-prose rounded-lg border border-bahaya bg-permukaan px-4 py-3 text-sm text-bahaya"
          >
            {pesanError}
          </p>
        ) : daftarProduk.length === 0 ? (
          <p className="rounded-lg border border-garis bg-permukaan px-4 py-6 text-sm text-teks-lembut">
            Belum ada produk
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {daftarProduk.map((produk) => (
              <KartuProduk key={produk.id} produk={produk} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

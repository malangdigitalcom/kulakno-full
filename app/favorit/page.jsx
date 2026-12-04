import FavoritClient from "@/app/favorit/FavoritClient";

export const metadata = {
  title: "Barang Favorit — Kulakno",
  description: "Daftar bahan baku dan kemasan favorit yang Anda simpan di browser.",
};

export default function HalamanFavorit() {
  return (
    <div className="flex flex-col gap-6 py-8">
      <div>
        <h1 className="text-2xl font-extrabold">Barang Favorit</h1>
        <p className="mt-1 text-sm text-teks-lembut">
          Tersimpan di browser Anda agar mudah memantau progres kuota 100% kapan saja.
        </p>
      </div>
      <FavoritClient />
    </div>
  );
}

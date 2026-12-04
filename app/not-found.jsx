import Tombol from "@/components/Tombol";

export default function TidakDitemukan() {
  return (
    <div className="flex flex-col items-start gap-4 py-16">
      <p className="rounded-full border border-garis bg-permukaan px-3 py-1 text-xs font-bold text-utama">
        404 · Tidak ditemukan
      </p>
      <h1 className="text-2xl font-extrabold sm:text-3xl">Halaman atau barang tidak ditemukan</h1>
      <p className="max-w-prose text-teks-lembut">
        Bahan baku, kemasan, atau halaman Kulakno yang Anda cari mungkin sudah ditutup, belum tayang, atau tautannya keliru.
      </p>
      <div className="flex flex-wrap gap-3">
        <Tombol href="/">Kembali ke beranda</Tombol>
        <Tombol href="/#katalog-kuota" varian="garis">
          Cek kuota
        </Tombol>
      </div>
    </div>
  );
}

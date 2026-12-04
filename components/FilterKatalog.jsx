import Link from "next/link";

export default function FilterKatalog({
  actionPath = "/",
  q = "",
  kategori = "",
  urut = "rekomendasi",
  daftarKategori = [],
  totalHasil = 0,
}) {
  const adaFilter = Boolean(q || kategori || (urut && urut !== "rekomendasi"));

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-garis bg-permukaan p-4">
      <form method="GET" action={actionPath} className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <label className="flex flex-1 flex-col gap-1 text-xs font-semibold text-teks-lembut sm:min-w-[200px]">
          Cari bahan baku atau kemasan
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Contoh: gula, cup, minyak..."
            className="w-full rounded-lg border border-garis bg-latar px-3 py-2 text-sm text-teks placeholder:text-teks-lembut focus:border-utama focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-teks-lembut sm:w-48">
          Kategori
          <select
            name="kategori"
            defaultValue={kategori}
            className="w-full rounded-lg border border-garis bg-latar px-3 py-2 text-sm text-teks focus:border-utama focus:outline-none"
          >
            <option value="">Semua kategori</option>
            {daftarKategori.map((kat) => (
              <option key={kat} value={kat}>
                {kat}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-teks-lembut sm:w-48">
          Urutkan
          <select
            name="urut"
            defaultValue={urut}
            className="w-full rounded-lg border border-garis bg-latar px-3 py-2 text-sm text-teks focus:border-utama focus:outline-none"
          >
            <option value="rekomendasi">Rekomendasi</option>
            <option value="kuota">Progres kuota tertinggi</option>
            <option value="termurah">Harga grosir termurah</option>
            <option value="termahal">Harga grosir termahal</option>
            <option value="terbaru">Terbaru</option>
          </select>
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-lg bg-utama px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-utama-gelap"
          >
            Terapkan
          </button>
          {adaFilter && (
            <Link
              href={actionPath}
              className="inline-flex items-center justify-center rounded-lg border border-garis bg-latar px-3.5 py-2 text-sm font-semibold text-teks hover:border-utama hover:text-utama"
            >
              Reset filter
            </Link>
          )}
        </div>
      </form>
      <p className="text-xs text-teks-lembut">
        Menampilkan <strong className="text-teks">{totalHasil}</strong> barang
        {q ? ` untuk "${q}"` : ""}
        {kategori ? ` pada kategori ${kategori}` : ""}.
      </p>
    </div>
  );
}

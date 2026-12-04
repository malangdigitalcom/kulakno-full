import Link from "next/link";

export default function CariKelola({
  actionPath = "/admin/produk",
  q = "",
  placeholder = "Cari nama barang atau kategori...",
  totalHasil = 0,
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-garis bg-permukaan p-4">
      <form method="GET" action={actionPath} className="flex flex-wrap items-center gap-2">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder={placeholder}
          aria-label={placeholder}
          className="min-w-[220px] flex-1 rounded-lg border border-garis bg-latar px-3 py-2 text-sm text-teks placeholder:text-teks-lembut focus:border-utama focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-lg bg-utama px-4 py-2 text-sm font-semibold text-white hover:bg-utama-gelap"
        >
          Cari
        </button>
        {q && (
          <Link
            href={actionPath}
            className="inline-flex items-center justify-center rounded-lg border border-garis bg-latar px-3.5 py-2 text-sm font-semibold text-teks hover:border-utama hover:text-utama"
          >
            Reset
          </Link>
        )}
      </form>
      <p className="text-xs text-teks-lembut">
        Ditemukan <strong className="text-teks">{totalHasil}</strong> barang
        {q ? ` untuk "${q}"` : ""}.
      </p>
    </div>
  );
}

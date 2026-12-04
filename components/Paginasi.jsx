import Link from "next/link";

function buatDaftarNomorHalaman(halaman, totalHalaman) {
  if (totalHalaman <= 7) {
    return Array.from({ length: totalHalaman }, (_, idx) => idx + 1);
  }

  const hasil = [1];
  const awal = Math.max(2, halaman - 1);
  const akhir = Math.min(totalHalaman - 1, halaman + 1);

  if (awal > 2) hasil.push("ellipsis-kiri");
  for (let i = awal; i <= akhir; i += 1) {
    hasil.push(i);
  }
  if (akhir < totalHalaman - 1) hasil.push("ellipsis-kanan");
  hasil.push(totalHalaman);

  return hasil;
}

export function buatUrlHalaman(actionPath, nomorHalaman, params = {}) {
  const sp = new URLSearchParams();
  for (const [kunci, nilai] of Object.entries(params)) {
    if (nilai !== undefined && nilai !== null && String(nilai).trim() !== "") {
      sp.set(kunci, String(nilai));
    }
  }
  if (nomorHalaman > 1) {
    sp.set("halaman", String(nomorHalaman));
  } else {
    sp.delete("halaman");
  }
  const query = sp.toString();
  return query ? `${actionPath}?${query}` : actionPath;
}

export default function Paginasi({
  actionPath = "/",
  halaman = 1,
  totalHalaman = 1,
  params = {},
}) {
  if (totalHalaman <= 1) return null;

  const daftarItem = buatDaftarNomorHalaman(halaman, totalHalaman);

  return (
    <nav
      aria-label="Navigasi halaman"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-garis pt-4 text-sm"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {halaman > 1 ? (
          <Link
            href={buatUrlHalaman(actionPath, halaman - 1, params)}
            className="inline-flex items-center rounded-lg border border-garis bg-latar px-3 py-1.5 font-semibold text-teks hover:border-utama hover:text-utama"
          >
            Sebelumnya
          </Link>
        ) : (
          <span className="inline-flex items-center rounded-lg border border-garis bg-permukaan px-3 py-1.5 font-semibold text-teks-lembut opacity-60">
            Sebelumnya
          </span>
        )}

        {daftarItem.map((item) =>
          typeof item === "string" ? (
            <span key={item} className="px-2 text-teks-lembut">
              ...
            </span>
          ) : item === halaman ? (
            <span
              key={item}
              aria-current="page"
              className="inline-flex min-w-[2.25rem] items-center justify-center rounded-lg bg-utama px-2.5 py-1.5 font-bold text-white"
            >
              {item}
            </span>
          ) : (
            <Link
              key={item}
              href={buatUrlHalaman(actionPath, item, params)}
              className="inline-flex min-w-[2.25rem] items-center justify-center rounded-lg border border-garis bg-latar px-2.5 py-1.5 font-semibold text-teks hover:border-utama hover:text-utama"
            >
              {item}
            </Link>
          )
        )}

        {halaman < totalHalaman ? (
          <Link
            href={buatUrlHalaman(actionPath, halaman + 1, params)}
            className="inline-flex items-center rounded-lg border border-garis bg-latar px-3 py-1.5 font-semibold text-teks hover:border-utama hover:text-utama"
          >
            Berikutnya
          </Link>
        ) : (
          <span className="inline-flex items-center rounded-lg border border-garis bg-permukaan px-3 py-1.5 font-semibold text-teks-lembut opacity-60">
            Berikutnya
          </span>
        )}
      </div>
      <p className="text-xs text-teks-lembut">
        Halaman <strong className="text-teks">{halaman}</strong> dari{" "}
        <strong className="text-teks">{totalHalaman}</strong>
      </p>
    </nav>
  );
}

import Link from "next/link";
import TautanKeranjang from "@/components/TautanKeranjang";
import TombolTema from "@/components/TombolTema";
import { ambilPengaturan } from "@/lib/pengaturan";

export default async function Header() {
  const pengaturan = await ambilPengaturan();

  return (
    <header className="border-b border-garis bg-latar">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <Link href="/" className="text-lg font-extrabold tracking-tight text-utama">
          {pengaturan.nama}
        </Link>
        <nav aria-label="Navigasi utama" className="flex flex-wrap items-center gap-2 sm:gap-3">
          <Link
            href="/#katalog-kuota"
            className="inline-flex items-center justify-center rounded-lg border border-garis bg-latar px-3 py-2 text-sm font-semibold text-teks transition-colors hover:border-utama hover:text-utama"
          >
            Cek Kuota
          </Link>
          <Link
            href="/tentang"
            className="inline-flex items-center justify-center rounded-lg border border-garis bg-latar px-3 py-2 text-sm font-semibold text-teks transition-colors hover:border-utama hover:text-utama"
          >
            Tentang
          </Link>
          <Link
            href="/favorit"
            className="inline-flex items-center justify-center rounded-lg border border-garis bg-latar px-3 py-2 text-sm font-semibold text-teks transition-colors hover:border-utama hover:text-utama"
          >
            Favorit
          </Link>
          <TautanKeranjang />
          <TombolTema />
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-lg bg-utama px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-utama-gelap"
          >
            Login
          </Link>
        </nav>
      </div>
    </header>
  );
}

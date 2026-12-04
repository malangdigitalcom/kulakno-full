import Link from "next/link";
import { ambilPengaturan } from "@/lib/pengaturan";

export default async function Footer() {
  const pengaturan = await ambilPengaturan();

  return (
    <footer className="mt-16 border-t border-garis bg-permukaan">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 text-sm text-teks-lembut sm:flex-row sm:justify-between">
        <div>
          <p className="font-bold text-teks">{pengaturan.nama}</p>
          <p>{pengaturan.alamat}</p>
          <p>{pengaturan.jam_operasional}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4 self-start">
          <Link href="/tentang" className="underline underline-offset-4 hover:text-utama">
            Tentang &amp; SOP
          </Link>
          <Link href="/login" className="underline underline-offset-4 hover:text-utama">
            Login Akun
          </Link>
        </div>
      </div>
    </footer>
  );
}

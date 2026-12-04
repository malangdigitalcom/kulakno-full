import Link from "next/link";
import { keluarPengguna } from "@/app/actions/auth";

export default function NavDashboard({ role = "umkm" }) {
  const linkUtama = role === "supplier" ? "/supplier" : "/umkm";
  const labelUtama = role === "supplier" ? "Dashboard Supplier" : "Dashboard UMKM";

  return (
    <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-garis pb-4 text-sm">
      <Link href={linkUtama} className="font-semibold hover:text-utama">
        {labelUtama}
      </Link>
      <Link href="/akun/password" className="font-semibold hover:text-utama">
        Ganti password
      </Link>
      <form action={keluarPengguna} className="ml-auto">
        <button type="submit" className="text-teks-lembut hover:text-bahaya">
          Keluar
        </button>
      </form>
    </nav>
  );
}

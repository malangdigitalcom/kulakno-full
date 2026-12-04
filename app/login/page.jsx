import Link from "next/link";
import FormLogin from "@/app/login/FormLogin";

export default async function HalamanLoginUtama({ searchParams }) {
  const sp = await searchParams;
  let pesanInfo = null;

  if (sp?.dari === "checkout") {
    pesanInfo = "Akun siap, silakan masuk dengan email dan password yang Anda daftarkan.";
  } else if (sp?.dari === "daftar-supplier") {
    pesanInfo = "Pendaftaran supplier diterima dan menunggu verifikasi Admin. Silakan masuk untuk memantau status.";
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col gap-6 py-12">
      <div>
        <h1 className="text-2xl font-extrabold">Masuk Kulakno</h1>
        <p className="mt-1 text-sm text-teks-lembut">
          Masuk ke dashboard UMKM, Supplier, atau Admin sesuai akun Anda.
        </p>
      </div>
      <FormLogin pesanInfo={pesanInfo} />
      <p className="text-sm text-teks-lembut">
        Mitra penyedia bahan baku/kemasan?{" "}
        <Link href="/supplier/daftar" className="font-semibold text-utama underline underline-offset-4">
          Daftar sebagai supplier
        </Link>
      </p>
    </div>
  );
}

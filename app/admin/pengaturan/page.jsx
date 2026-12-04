import FormPengaturan from "@/app/admin/pengaturan/FormPengaturan";
import NavAdmin from "@/components/NavAdmin";
import { ambilPengaturan } from "@/lib/pengaturan";
import { requireRole } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanPengaturanAdmin() {
  await requireRole("admin");
  const pengaturan = await ambilPengaturan();

  return (
    <div className="flex flex-col gap-6 py-8">
      <NavAdmin />
      <div>
        <h1 className="text-2xl font-extrabold">Pengaturan Kulakno</h1>
        <p className="mt-1 text-sm text-teks-lembut">
          Ubah identitas publik, nomor WhatsApp Admin resmi, jam operasional, dan alamat distribusi Kulakno.
        </p>
      </div>
      <FormPengaturan pengaturan={pengaturan} />
    </div>
  );
}

import NavAdmin from "@/components/NavAdmin";
import NavDashboard from "@/components/NavDashboard";
import FormGantiPassword from "@/app/admin/password/FormGantiPassword";
import { requireRole } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanGantiPasswordAkun() {
  const { profil } = await requireRole(["umkm", "supplier", "admin"]);

  return (
    <div className="flex flex-col gap-6 py-8">
      {profil.role === "admin" ? <NavAdmin /> : <NavDashboard role={profil.role} />}
      <div>
        <h1 className="text-2xl font-extrabold">Ganti password</h1>
        <p className="mt-1 text-sm text-teks-lembut">
          Gunakan password baru minimal 8 karakter untuk menjaga keamanan akun Anda.
        </p>
      </div>
      <FormGantiPassword />
    </div>
  );
}

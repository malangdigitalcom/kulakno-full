import KelolaAkunClient from "@/app/admin/akun/KelolaAkunClient";
import NavAdmin from "@/components/NavAdmin";
import Paginasi from "@/components/Paginasi";
import { buatClientAdmin } from "@/lib/supabase/admin";
import { requireRole } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanAkunAdmin({ searchParams }) {
  const { user } = await requireRole("admin");
  const sp = await searchParams;
  const q = String(sp?.q ?? "").trim();
  const roleFilter = String(sp?.role ?? "").trim();
  const halamanReq = Math.max(1, Number.parseInt(String(sp?.halaman ?? "1"), 10) || 1);
  const perHalaman = 15;

  let daftarAkun = [];
  let totalAkun = 0;
  let pesanError = null;

  try {
    const supabaseAdmin = buatClientAdmin();
    let query = supabaseAdmin
      .from("profil_pengguna")
      .select("user_id, email, nama_lengkap, role, aktif, created_at", { count: "exact" });

    if (roleFilter && ["umkm", "supplier", "admin"].includes(roleFilter)) {
      query = query.eq("role", roleFilter);
    }
    if (q) {
      const aman = q.replace(/[,()]/g, " ").trim();
      if (aman) {
        query = query.or(`email.ilike.%${aman}%,nama_lengkap.ilike.%${aman}%`);
      }
    }

    const dari = (halamanReq - 1) * perHalaman;
    const { data: users, count, error } = await query
      .order("created_at", { ascending: false })
      .range(dari, dari + perHalaman - 1);

    if (error) {
      pesanError = "Gagal mengambil daftar pengguna dari database.";
    } else {
      totalAkun = count ?? 0;
      const supplierIds = (users ?? [])
        .filter((u) => u.role === "supplier")
        .map((u) => u.user_id);

      const petaSupplier = new Map();
      if (supplierIds.length > 0) {
        const { data: supRows } = await supabaseAdmin
          .from("profil_supplier")
          .select(
            "id, user_id, kode_mitra, nama_usaha, kontak_wa, alamat_gudang, status_verifikasi, izin_upload"
          )
          .in("user_id", supplierIds);
        for (const s of supRows ?? []) {
          petaSupplier.set(s.user_id, s);
        }
      }

      daftarAkun = (users ?? []).map((u) => ({
        ...u,
        supplier: petaSupplier.get(u.user_id) ?? null,
      }));
    }
  } catch (err) {
    pesanError = err?.message?.startsWith("Konfigurasi Supabase")
      ? err.message
      : "Gagal terhubung ke layanan admin.";
  }

  const totalHalaman = Math.max(1, Math.ceil(totalAkun / perHalaman));

  return (
    <div className="flex flex-col gap-6 py-8">
      <NavAdmin />
      <div>
        <h1 className="text-2xl font-extrabold">Kelola Akun, Supplier &amp; Role</h1>
        <p className="mt-1 text-sm text-teks-lembut">
          Verifikasi supplier, atur izin upload, aktif/nonaktif akun, ubah role, atau tambahkan admin baru. Identitas mitra supplier hanya tampil di halaman ini.
        </p>
      </div>
      {pesanError ? (
        <p role="alert" className="rounded-lg border border-bahaya bg-permukaan px-4 py-3 text-sm text-bahaya">
          {pesanError}
        </p>
      ) : (
        <>
          <KelolaAkunClient
            daftarAkun={daftarAkun}
            adminSaatIniId={user.id}
            q={q}
            roleFilter={roleFilter}
          />
          <Paginasi
            actionPath="/admin/akun"
            halaman={Math.min(halamanReq, totalHalaman)}
            totalHalaman={totalHalaman}
            params={{ q, role: roleFilter }}
          />
        </>
      )}
    </div>
  );
}

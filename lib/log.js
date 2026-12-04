import "server-only";
import { buatClientAdmin } from "@/lib/supabase/admin";
import { ambilSesiPengguna } from "@/lib/supabase/server";

export async function catatLog({
  aksi,
  targetTabel = null,
  targetId = null,
  catatan = null,
  aktorUserId = null,
  aktorRole = null,
}) {
  if (!aksi) return;

  try {
    let uid = aktorUserId ?? null;
    let role = aktorRole ?? null;

    if (!uid || !role) {
      const sesi = await ambilSesiPengguna().catch(() => null);
      uid = uid || sesi?.user?.id || null;
      role = role || sesi?.profil?.role || null;
    }

    const supabaseAdmin = buatClientAdmin();
    await supabaseAdmin.from("log_aktivitas").insert({
      aktor_user_id: uid,
      aktor_role: role,
      aksi: String(aksi).slice(0, 120),
      target_tabel: targetTabel ? String(targetTabel).slice(0, 80) : null,
      target_id: targetId !== null && targetId !== undefined ? String(targetId).slice(0, 120) : null,
      catatan: catatan ? String(catatan).slice(0, 500) : null,
    });
  } catch {
    // Jangan pernah gagalkan aksi utama hanya karena pencatatan log bermasalah.
  }
}

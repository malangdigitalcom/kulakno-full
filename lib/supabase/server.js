import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { buatClientAdmin } from "@/lib/supabase/admin";

/**
 * Klien Supabase publik sisi server (menggunakan SUPABASE_PUBLISHABLE_KEY, tunduk pada RLS).
 * Dipakai untuk membaca katalog/data publik tanpa membaca atau menulis cookie.
 */
export function buatClientPublik() {
  const url = process.env.SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Konfigurasi Supabase belum lengkap. Pastikan SUPABASE_URL dan SUPABASE_PUBLISHABLE_KEY sudah diisi."
    );
  }

  return createClient(url, publishableKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Alias kompatibilitas untuk koneksi admin server.
 */
export function buatClientServer() {
  return buatClientAdmin();
}

/**
 * Membuat client Supabase Auth sisi server berbasis cookie (@supabase/ssr).
 * Menggunakan SUPABASE_URL dan SUPABASE_PUBLISHABLE_KEY.
 */
export async function buatClientAuth() {
  const url = process.env.SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Konfigurasi Supabase Auth belum lengkap. Pastikan SUPABASE_URL dan SUPABASE_PUBLISHABLE_KEY sudah diisi."
    );
  }

  const cookieStore = await cookies();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Penulisan cookie diabaikan saat dipanggil dari Server Component.
        }
      },
    },
  });
}

/**
 * Mengambil sesi user login beserta profil_pengguna dan profil_supplier (jika role supplier).
 * Mengembalikan { supabase, user, profil, supplier } atau { supabase, user: null, profil: null, supplier: null }.
 */
export async function ambilSesiPengguna() {
  const supabase = await buatClientAuth();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { supabase, user: null, profil: null, supplier: null };
  }

  const { data: profil } = await supabase
    .from("profil_pengguna")
    .select("user_id, email, nama_lengkap, role, aktif")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!profil || profil.aktif === false) {
    return { supabase, user, profil: profil ?? null, supplier: null };
  }

  let supplier = null;
  if (profil.role === "supplier") {
    const { data: dataSupplier } = await supabase
      .from("profil_supplier")
      .select("id, user_id, kode_mitra, nama_usaha, kontak_wa, alamat_gudang, status_verifikasi, izin_upload")
      .eq("user_id", user.id)
      .maybeSingle();
    supplier = dataSupplier ?? null;
  }

  return { supabase, user, profil, supplier };
}

export function tujuanDashboardRole(role) {
  if (role === "admin") return "/admin";
  if (role === "supplier") return "/supplier";
  return "/umkm";
}

/**
 * Memastikan halaman hanya dapat dibuka oleh user yang login dengan salah satu role yang diizinkan.
 * Mengarahkan ke /login (atau dashboard miliknya bila role berbeda).
 */
export async function requireRole(allowedRoles) {
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  let sesi = null;

  try {
    sesi = await ambilSesiPengguna();
  } catch {
    sesi = null;
  }

  if (!sesi?.user || !sesi?.profil || sesi.profil.aktif === false) {
    redirect("/login");
  }

  if (!roles.includes(sesi.profil.role)) {
    redirect(tujuanDashboardRole(sesi.profil.role));
  }

  return sesi;
}

/**
 * Memeriksa sesi admin di server. Jika belum login atau bukan admin, user bernilai null.
 */
export async function pastikanAdminLogin() {
  const sesi = await ambilSesiPengguna();
  if (!sesi.user || !sesi.profil || sesi.profil.aktif === false || sesi.profil.role !== "admin") {
    return { supabase: sesi.supabase, user: null, profil: sesi.profil };
  }

  return { supabase: sesi.supabase, user: sesi.user, profil: sesi.profil };
}

/**
 * Memastikan halaman /admin hanya bisa dibuka oleh admin yang sudah login.
 */
export async function wajibLoginAdmin() {
  const sesi = await requireRole("admin");
  return sesi.user;
}

/**
 * Helper otorisasi di Server Action atau Route Handler.
 * Mengembalikan { ok: true, supabase, user, profil, supplier } atau { ok: false, error, status }.
 */
export async function requireActionRole(allowedRoles) {
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  try {
    const sesi = await ambilSesiPengguna();
    if (!sesi?.user) {
      return {
        ok: false,
        status: 401,
        error: "Sesi login tidak ditemukan. Silakan masuk terlebih dahulu.",
      };
    }

    if (!sesi?.profil || sesi.profil.aktif === false) {
      return {
        ok: false,
        status: 403,
        error: "Akun Anda tidak aktif atau belum memiliki akses.",
      };
    }

    if (!roles.includes(sesi.profil.role)) {
      return {
        ok: false,
        status: 403,
        error: "Anda tidak memiliki izin untuk melakukan aksi ini.",
      };
    }

    return {
      ok: true,
      status: 200,
      supabase: sesi.supabase,
      user: sesi.user,
      profil: sesi.profil,
      supplier: sesi.supplier,
    };
  } catch (err) {
    return {
      ok: false,
      status: 500,
      error: err?.message?.startsWith("Konfigurasi Supabase")
        ? err.message
        : "Gagal memverifikasi sesi pengguna di server.",
    };
  }
}

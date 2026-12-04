import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Membuat client Supabase sisi server menggunakan secret key.
 * Hanya digunakan di Server Component, Server Action, atau Route Handler.
 */
export function buatClientServer() {
  const url = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error(
      "Konfigurasi Supabase belum lengkap. Pastikan SUPABASE_URL dan SUPABASE_SECRET_KEY sudah diisi."
    );
  }

  return createClient(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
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
 * Memeriksa sesi admin di server. Jika belum login, mengembalikan { supabase, user: null }.
 */
export async function pastikanAdminLogin() {
  const supabase = await buatClientAuth();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { supabase, user: null };
  }

  return { supabase, user };
}

/**
 * Memastikan halaman /admin hanya bisa dibuka oleh admin yang sudah login.
 * Jika belum login, mengalihkan ke /admin/login.
 */
export async function wajibLoginAdmin() {
  let user = null;

  try {
    const hasil = await pastikanAdminLogin();
    user = hasil.user;
  } catch {
    user = null;
  }

  if (!user) {
    redirect("/admin/login");
  }

  return user;
}

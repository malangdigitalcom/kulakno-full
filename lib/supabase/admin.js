import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Klien admin Supabase sisi server menggunakan SUPABASE_SECRET_KEY (melewati RLS).
 * Hanya dipakai di sisi server untuk operasi yang memang tidak bisa lewat RLS
 * (buat akun, Storage, agregat, transaksi checkout), selalu setelah validasi server.
 */
export function buatClientAdmin() {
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

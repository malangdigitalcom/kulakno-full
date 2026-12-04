"use server";

import { redirect } from "next/navigation";
import { buatClientAuth } from "@/lib/supabase/server";

export async function loginAdmin(stateSebelumnya, formData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return {
      error: "Email dan password wajib diisi.",
      email,
    };
  }

  let berhasil = false;

  try {
    const supabase = await buatClientAuth();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      if (error.message?.toLowerCase().includes("invalid login credentials")) {
        return {
          error: "Email atau password salah. Periksa kembali lalu coba lagi.",
          email,
        };
      }
      return {
        error: "Gagal masuk. Periksa email dan password Anda, lalu coba lagi.",
        email,
      };
    }

    berhasil = true;
  } catch (err) {
    return {
      error: err?.message?.startsWith("Konfigurasi Supabase")
        ? err.message
        : "Gagal terhubung ke layanan autentikasi. Coba lagi beberapa saat lagi.",
      email,
    };
  }

  if (berhasil) {
    redirect("/admin");
  }
}

export async function keluarAdmin() {
  try {
    const supabase = await buatClientAuth();
    await supabase.auth.signOut();
  } catch {
    // Tetap arahkan ke halaman login meskipun sesi sudah tidak berlaku.
  }

  redirect("/admin/login");
}

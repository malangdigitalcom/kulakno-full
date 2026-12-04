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

export async function gantiPasswordAdmin(stateSebelumnya, formData) {
  const passwordBaru = String(formData.get("password_baru") ?? "");
  const konfirmasiPassword = String(formData.get("konfirmasi_password") ?? "");

  try {
    const supabase = await buatClientAuth();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return {
        error: "Anda harus login sebagai admin untuk mengganti password.",
        sukses: null,
      };
    }

    if (passwordBaru.length < 8) {
      return {
        error: "Password baru minimal 8 karakter.",
        sukses: null,
      };
    }

    if (passwordBaru !== konfirmasiPassword) {
      return {
        error: "Password baru dan konfirmasi password tidak sama.",
        sukses: null,
      };
    }

    const { error } = await supabase.auth.updateUser({
      password: passwordBaru,
    });

    if (error) {
      if (
        error.code === "same_password" ||
        error.message?.toLowerCase().includes("different from the old password")
      ) {
        return {
          error: "Password baru harus berbeda dari password yang sedang digunakan.",
          sukses: null,
        };
      }
      if (error.code === "weak_password") {
        return {
          error: "Password terlalu lemah. Gunakan minimal 8 karakter dengan kombinasi yang kuat.",
          sukses: null,
        };
      }
      return {
        error: "Gagal mengganti password. Silakan coba lagi.",
        sukses: null,
      };
    }

    return {
      error: null,
      sukses: "Password berhasil diganti.",
    };
  } catch (err) {
    return {
      error: err?.message?.startsWith("Konfigurasi Supabase")
        ? err.message
        : "Gagal terhubung ke layanan autentikasi. Coba lagi beberapa saat lagi.",
      sukses: null,
    };
  }
}

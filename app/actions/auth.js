"use server";

import { redirect } from "next/navigation";
import { buatClientAuth, tujuanDashboardRole } from "@/lib/supabase/server";

export async function loginPengguna(stateSebelumnya, formData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return {
      error: "Email dan password wajib diisi.",
      email,
    };
  }

  let tujuan = "/umkm";

  try {
    const supabase = await buatClientAuth();
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !authData?.user) {
      if (error?.message?.toLowerCase().includes("invalid login credentials")) {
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

    const { data: profil, error: profilError } = await supabase
      .from("profil_pengguna")
      .select("role, aktif")
      .eq("user_id", authData.user.id)
      .maybeSingle();

    if (profilError || !profil) {
      await supabase.auth.signOut();
      return {
        error: "Profil pengguna tidak ditemukan. Hubungi Admin Kulakno.",
        email,
      };
    }

    if (profil.aktif === false) {
      await supabase.auth.signOut();
      return {
        error: "Akun Anda dinonaktifkan. Hubungi Admin Kulakno.",
        email,
      };
    }

    if (profil.role === "supplier") {
      const { data: supplier } = await supabase
        .from("profil_supplier")
        .select("status_verifikasi")
        .eq("user_id", authData.user.id)
        .maybeSingle();

      if (supplier?.status_verifikasi === "diblokir") {
        await supabase.auth.signOut();
        return {
          error: "Akun supplier Anda sedang diblokir. Hubungi Admin Kulakno.",
          email,
        };
      }
    }

    tujuan = tujuanDashboardRole(profil.role);
  } catch (err) {
    return {
      error: err?.message?.startsWith("Konfigurasi Supabase")
        ? err.message
        : "Gagal terhubung ke layanan autentikasi. Coba lagi beberapa saat lagi.",
      email,
    };
  }

  redirect(tujuan);
}

export async function keluarPengguna() {
  try {
    const supabase = await buatClientAuth();
    await supabase.auth.signOut();
  } catch {
    // Tetap arahkan ke login meskipun sesi sudah tidak berlaku.
  }

  redirect("/login");
}

export async function gantiPasswordPengguna(stateSebelumnya, formData) {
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
        error: "Anda harus login terlebih dahulu untuk mengganti password.",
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

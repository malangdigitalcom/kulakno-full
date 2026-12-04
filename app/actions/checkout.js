"use server";

import { revalidatePath } from "next/cache";
import { buatClientAdmin } from "@/lib/supabase/admin";
import { ambilSesiPengguna } from "@/lib/supabase/server";

export async function buatCheckout(stateSebelumnya, formData) {
  const values = {
    nama_usaha: String(formData.get("nama_usaha") ?? "").trim(),
    jenis_usaha: String(formData.get("jenis_usaha") ?? "").trim(),
    no_wa: String(formData.get("no_wa") ?? "").trim(),
    alamat_pengiriman: String(formData.get("alamat_pengiriman") ?? "").trim(),
    nama_lengkap: String(formData.get("nama_lengkap") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
  };
  const password = String(formData.get("password") ?? "");
  const konfirmasiPassword = String(formData.get("konfirmasi_password") ?? "");
  const itemsRaw = String(formData.get("items_json") ?? "[]");

  let itemsKlien = [];
  try {
    const parsed = JSON.parse(itemsRaw);
    if (Array.isArray(parsed)) {
      itemsKlien = parsed
        .map((it) => ({
          produk_id: Number(it?.produkId ?? it?.produk_id),
          jumlah_slot: Math.floor(Number(it?.qty ?? it?.jumlah_slot)),
        }))
        .filter(
          (it) =>
            Number.isSafeInteger(it.produk_id) &&
            it.produk_id > 0 &&
            Number.isSafeInteger(it.jumlah_slot) &&
            it.jumlah_slot > 0
        );
    }
  } catch {
    itemsKlien = [];
  }

  if (itemsKlien.length === 0) {
    return {
      ok: false,
      error: "Keranjang kosong atau item pesanan tidak valid.",
      errors: {},
      values,
    };
  }

  let sesi = null;
  try {
    sesi = await ambilSesiPengguna();
  } catch {
    sesi = null;
  }

  const sudahLoginUmkm = Boolean(sesi?.user && sesi?.profil?.role === "umkm" && sesi?.profil?.aktif);

  const errors = {};
  if (!values.nama_usaha || values.nama_usaha.length > 100) {
    errors.nama_usaha = "Nama usaha wajib diisi (maksimal 100 karakter).";
  }
  if (!values.jenis_usaha || values.jenis_usaha.length > 60) {
    errors.jenis_usaha = "Jenis usaha kuliner wajib diisi.";
  }
  const waBersih = values.no_wa.replace(/\D/g, "");
  if (waBersih.length < 9 || waBersih.length > 15) {
    errors.no_wa = "Nomor WhatsApp harus berupa angka yang valid (9–15 digit).";
  }
  if (!values.alamat_pengiriman || values.alamat_pengiriman.length < 8) {
    errors.alamat_pengiriman = "Alamat pengiriman wajib diisi lengkap.";
  }

  if (!sudahLoginUmkm) {
    if (!values.nama_lengkap) errors.nama_lengkap = "Nama lengkap penanggung jawab wajib diisi.";
    if (!values.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      errors.email = "Email yang valid wajib diisi.";
    }
    if (password.length < 8) {
      errors.password = "Password minimal 8 karakter.";
    } else if (password !== konfirmasiPassword) {
      errors.konfirmasi_password = "Password dan konfirmasi password tidak sama.";
    }
  }

  if (Object.keys(errors).length > 0) {
    return {
      ok: false,
      error: "Periksa kembali data UMKM yang masih belum lengkap atau salah.",
      errors,
      values,
    };
  }

  try {
    const supabaseAdmin = buatClientAdmin();
    let umkmUserId = null;

    if (sudahLoginUmkm) {
      umkmUserId = sesi.user.id;
    } else {
      const { data: profilSudahAda } = await supabaseAdmin
        .from("profil_pengguna")
        .select("user_id, role, aktif")
        .eq("email", values.email)
        .maybeSingle();

      if (profilSudahAda) {
        return {
          ok: false,
          error:
            profilSudahAda.role === "umkm"
              ? "Email sudah terdaftar sebagai akun UMKM. Silakan masuk terlebih dahulu di halaman Login sebelum checkout."
              : "Email sudah terdaftar untuk role lain. Gunakan email lain untuk akun UMKM.",
          errors: { email: "Email sudah terdaftar." },
          values,
        };
      }

      const { data: userBaru, error: errBuatUser } = await supabaseAdmin.auth.admin.createUser({
        email: values.email,
        password,
        email_confirm: true,
        user_metadata: {
          nama_lengkap: values.nama_lengkap,
        },
      });

      if (errBuatUser || !userBaru?.user?.id) {
        return {
          ok: false,
          error:
            errBuatUser?.message?.toLowerCase().includes("already")
              ? "Email sudah terdaftar. Silakan masuk terlebih dahulu di halaman Login."
              : "Gagal membuat akun UMKM. Periksa email Anda lalu coba lagi.",
          errors: {},
          values,
        };
      }

      umkmUserId = userBaru.user.id;

      const { error: errProfil } = await supabaseAdmin.from("profil_pengguna").upsert({
        user_id: umkmUserId,
        email: values.email,
        nama_lengkap: values.nama_lengkap,
        role: "umkm",
        aktif: true,
      });

      if (errProfil) {
        return {
          ok: false,
          error: "Gagal menyimpan profil akun UMKM.",
          errors: {},
          values,
        };
      }
    }

    const { error: errUmkm } = await supabaseAdmin.from("profil_umkm").upsert(
      {
        user_id: umkmUserId,
        nama_usaha: values.nama_usaha,
        jenis_usaha: values.jenis_usaha,
        no_wa: waBersih,
        alamat_pengiriman: values.alamat_pengiriman,
      },
      { onConflict: "user_id" }
    );

    if (errUmkm) {
      return {
        ok: false,
        error: "Gagal menyimpan profil usaha UMKM.",
        errors: {},
        values,
      };
    }

    const { data: hasilPo, error: errDp } = await supabaseAdmin.rpc("proses_checkout_dp", {
      p_user_id: umkmUserId,
      p_items: itemsKlien,
    });

    if (errDp) {
      return {
        ok: false,
        error: errDp.message || "Simulasi DP gagal diproses. Pastikan sisa slot masih mencukupi.",
        errors: {},
        values,
      };
    }

    try {
      await supabaseAdmin.from("log_aktivitas").insert({
        aktor_user_id: umkmUserId,
        aktor_role: "umkm",
        aksi: "checkout_simulasi_dp",
        target_tabel: "po_pesanan",
        target_id: (hasilPo ?? []).map((p) => p.kode_po).join(","),
        catatan: `Checkout DP ${(hasilPo ?? []).length} item PO`,
      });
    } catch {
      // Abaikan kegagalan log sekunder agar checkout tetap sukses.
    }

    revalidatePath("/");
    revalidatePath("/umkm");
    revalidatePath("/admin");
    revalidatePath("/supplier");

    return {
      ok: true,
      sudahLoginUmkm,
      pesan: sudahLoginUmkm
        ? "Simulasi DP berhasil. Slot Anda sudah dikunci."
        : "Akun siap, silakan masuk",
      poList: hasilPo ?? [],
      error: null,
      errors: {},
      values,
    };
  } catch (err) {
    return {
      ok: false,
      error: err?.message?.startsWith("Konfigurasi Supabase")
        ? err.message
        : "Terjadi kesalahan saat memproses checkout DP. Silakan coba lagi.",
      errors: {},
      values,
    };
  }
}

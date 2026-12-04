"use server";

import { revalidatePath } from "next/cache";
import { catatLog } from "@/lib/log";
import { buatClientAdmin } from "@/lib/supabase/admin";
import { requireActionRole } from "@/lib/supabase/server";

const ROLE_VALID = new Set(["umkm", "supplier", "admin"]);
const STATUS_SUPPLIER_VALID = new Set(["menunggu", "terverifikasi", "diblokir"]);

async function hitungAdminAktif(supabaseAdmin) {
  const { count } = await supabaseAdmin
    .from("profil_pengguna")
    .select("user_id", { count: "exact", head: true })
    .eq("role", "admin")
    .eq("aktif", true);
  return count ?? 0;
}

export async function verifikasiSupplier(supplierId, statusBaru, izinUpload = null) {
  const auth = await requireActionRole("admin");
  if (!auth.ok) return { ok: false, error: auth.error };

  const idSup = Number(supplierId);
  if (!Number.isSafeInteger(idSup) || idSup <= 0) {
    return { ok: false, error: "ID supplier tidak valid." };
  }
  if (!STATUS_SUPPLIER_VALID.has(statusBaru)) {
    return { ok: false, error: "Status verifikasi tidak valid." };
  }

  const supabaseAdmin = buatClientAdmin();
  const { data: sup, error: errCari } = await supabaseAdmin
    .from("profil_supplier")
    .select("id, kode_mitra, nama_usaha, status_verifikasi, izin_upload")
    .eq("id", idSup)
    .maybeSingle();

  if (errCari || !sup) {
    return { ok: false, error: "Data supplier tidak ditemukan." };
  }

  const izinFinal =
    statusBaru === "terverifikasi"
      ? typeof izinUpload === "boolean"
        ? izinUpload
        : true
      : false;

  const { error: errUpdate } = await supabaseAdmin
    .from("profil_supplier")
    .update({ status_verifikasi: statusBaru, izin_upload: izinFinal })
    .eq("id", idSup);

  if (errUpdate) {
    return { ok: false, error: "Gagal memperbarui status verifikasi supplier." };
  }

  await catatLog({
    aktorUserId: auth.user.id,
    aktorRole: "admin",
    aksi: `verifikasi_supplier_${statusBaru}`,
    targetTabel: "profil_supplier",
    targetId: String(idSup),
    catatan: `Supplier ${sup.kode_mitra} (${sup.nama_usaha}) -> ${statusBaru}, izin_upload=${izinFinal}`,
  });

  revalidatePath("/admin/akun");
  revalidatePath("/admin/produk");
  revalidatePath("/admin");
  revalidatePath("/supplier");

  return {
    ok: true,
    message: `Status supplier ${sup.kode_mitra} diubah menjadi ${statusBaru}.`,
  };
}

export async function toggleIzinUploadSupplier(supplierId, izinBaru) {
  const auth = await requireActionRole("admin");
  if (!auth.ok) return { ok: false, error: auth.error };

  const idSup = Number(supplierId);
  if (!Number.isSafeInteger(idSup) || idSup <= 0) {
    return { ok: false, error: "ID supplier tidak valid." };
  }

  const supabaseAdmin = buatClientAdmin();
  const { data: sup } = await supabaseAdmin
    .from("profil_supplier")
    .select("id, kode_mitra, status_verifikasi")
    .eq("id", idSup)
    .maybeSingle();

  if (!sup) {
    return { ok: false, error: "Data supplier tidak ditemukan." };
  }

  const izinBool = Boolean(izinBaru);
  if (izinBool && sup.status_verifikasi !== "terverifikasi") {
    return {
      ok: false,
      error: "Verifikasi supplier terlebih dahulu sebelum mengaktifkan izin upload.",
    };
  }

  const { error } = await supabaseAdmin
    .from("profil_supplier")
    .update({ izin_upload: izinBool })
    .eq("id", idSup);

  if (error) {
    return { ok: false, error: "Gagal memperbarui izin upload supplier." };
  }

  await catatLog({
    aktorUserId: auth.user.id,
    aktorRole: "admin",
    aksi: izinBool ? "aktifkan_izin_upload" : "nonaktifkan_izin_upload",
    targetTabel: "profil_supplier",
    targetId: String(idSup),
    catatan: `Izin upload ${sup.kode_mitra}: ${izinBool}`,
  });

  revalidatePath("/admin/akun");
  revalidatePath("/admin/produk");
  revalidatePath("/supplier");

  return {
    ok: true,
    message: `Izin upload ${sup.kode_mitra} ${izinBool ? "diaktifkan" : "dinonaktifkan"}.`,
  };
}

export async function toggleAktifAkun(targetUserId, aktifBaru) {
  const auth = await requireActionRole("admin");
  if (!auth.ok) return { ok: false, error: auth.error };

  const uid = String(targetUserId ?? "").trim();
  if (!uid) return { ok: false, error: "ID pengguna tidak valid." };

  const aktifBool = Boolean(aktifBaru);
  if (uid === auth.user.id && !aktifBool) {
    return { ok: false, error: "Anda tidak dapat menonaktifkan akun Anda sendiri." };
  }

  const supabaseAdmin = buatClientAdmin();
  const { data: target } = await supabaseAdmin
    .from("profil_pengguna")
    .select("user_id, email, role, aktif")
    .eq("user_id", uid)
    .maybeSingle();

  if (!target) {
    return { ok: false, error: "Pengguna tidak ditemukan." };
  }

  if (!aktifBool && target.role === "admin" && target.aktif) {
    const jumlahAdminAktif = await hitungAdminAktif(supabaseAdmin);
    if (jumlahAdminAktif <= 1) {
      return { ok: false, error: "Tidak dapat menonaktifkan admin aktif terakhir." };
    }
  }

  const { error: errProfil } = await supabaseAdmin
    .from("profil_pengguna")
    .update({ aktif: aktifBool })
    .eq("user_id", uid);

  if (errProfil) {
    return { ok: false, error: "Gagal mengubah status aktif akun." };
  }

  const { error: errAuth } = await supabaseAdmin.auth.admin.updateUserById(uid, {
    ban_duration: aktifBool ? "none" : "876000h",
  });

  if (errAuth) {
    return {
      ok: false,
      error: "Status profil diperbarui, tetapi sinkronisasi blokir Auth gagal.",
    };
  }

  await catatLog({
    aktorUserId: auth.user.id,
    aktorRole: "admin",
    aksi: aktifBool ? "aktifkan_akun" : "nonaktifkan_akun",
    targetTabel: "profil_pengguna",
    targetId: uid,
    catatan: `Akun ${target.email || uid} (${target.role}) -> aktif=${aktifBool}`,
  });

  revalidatePath("/admin/akun");
  return {
    ok: true,
    message: `Akun ${target.email || uid} ${aktifBool ? "diaktifkan" : "dinonaktifkan"}.`,
  };
}

export async function ubahRoleAkun(targetUserId, roleBaru) {
  const auth = await requireActionRole("admin");
  if (!auth.ok) return { ok: false, error: auth.error };

  const uid = String(targetUserId ?? "").trim();
  const roleTujuan = String(roleBaru ?? "").trim();
  if (!uid || !ROLE_VALID.has(roleTujuan)) {
    return { ok: false, error: "Data pengguna atau role tidak valid." };
  }

  if (uid === auth.user.id && roleTujuan !== "admin") {
    return { ok: false, error: "Anda tidak dapat menurunkan role akun Anda sendiri." };
  }

  const supabaseAdmin = buatClientAdmin();
  const { data: target } = await supabaseAdmin
    .from("profil_pengguna")
    .select("user_id, email, role, aktif")
    .eq("user_id", uid)
    .maybeSingle();

  if (!target) {
    return { ok: false, error: "Pengguna tidak ditemukan." };
  }

  if (target.role === "admin" && target.aktif && roleTujuan !== "admin") {
    const jumlahAdminAktif = await hitungAdminAktif(supabaseAdmin);
    if (jumlahAdminAktif <= 1) {
      return { ok: false, error: "Tidak dapat menurunkan role admin aktif terakhir." };
    }
  }

  if (target.role === roleTujuan) {
    return { ok: true, message: "Role pengguna tidak berubah." };
  }

  const { error } = await supabaseAdmin
    .from("profil_pengguna")
    .update({ role: roleTujuan })
    .eq("user_id", uid);

  if (error) {
    return { ok: false, error: "Gagal mengubah role akun." };
  }

  await catatLog({
    aktorUserId: auth.user.id,
    aktorRole: "admin",
    aksi: "ubah_role_akun",
    targetTabel: "profil_pengguna",
    targetId: uid,
    catatan: `Role ${target.email || uid}: ${target.role} -> ${roleTujuan}`,
  });

  revalidatePath("/admin/akun");
  return {
    ok: true,
    message: `Role ${target.email || uid} diubah menjadi ${roleTujuan}.`,
  };
}

export async function tambahAdminBaru(_prevState, formData) {
  const auth = await requireActionRole("admin");
  if (!auth.ok) return { ok: false, pesan: auth.error, errors: {} };

  const nama = String(formData.get("nama_lengkap") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const errors = {};

  if (!nama || nama.length > 100) {
    errors.nama_lengkap = "Nama lengkap wajib diisi.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Format email tidak valid.";
  }
  if (password.length < 8) {
    errors.password = "Password sementara minimal 8 karakter.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, pesan: "Periksa kembali isian admin baru.", errors };
  }

  try {
    const supabaseAdmin = buatClientAdmin();
    const { data: created, error: errAuth } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { nama_lengkap: nama, role: "admin" },
    });

    if (errAuth || !created?.user) {
      const msg = errAuth?.message?.toLowerCase() ?? "";
      if (msg.includes("already") || msg.includes("registered")) {
        return {
          ok: false,
          pesan: "Email sudah terdaftar.",
          errors: { email: "Gunakan email lain atau ubah role akun yang sudah ada." },
        };
      }
      return { ok: false, pesan: "Gagal membuat akun admin baru.", errors: {} };
    }

    const { error: errProfil } = await supabaseAdmin.from("profil_pengguna").upsert(
      {
        user_id: created.user.id,
        email,
        nama_lengkap: nama,
        role: "admin",
        aktif: true,
      },
      { onConflict: "user_id" }
    );

    if (errProfil) {
      return { ok: false, pesan: "User dibuat, tetapi gagal menyimpan profil admin.", errors: {} };
    }

    await catatLog({
      aktorUserId: auth.user.id,
      aktorRole: "admin",
      aksi: "tambah_admin_baru",
      targetTabel: "profil_pengguna",
      targetId: created.user.id,
      catatan: `Admin baru dibuat: ${email} (${nama})`,
    });

    revalidatePath("/admin/akun");
    return {
      ok: true,
      pesan: `Admin baru ${email} berhasil ditambahkan.`,
      errors: {},
    };
  } catch (err) {
    return {
      ok: false,
      pesan: err?.message?.startsWith("Konfigurasi Supabase")
        ? err.message
        : "Gagal terhubung ke layanan admin.",
      errors: {},
    };
  }
}

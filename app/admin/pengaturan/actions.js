"use server";

import { revalidatePath } from "next/cache";
import { requireActionRole } from "@/lib/supabase/server";
import { validasiPengaturan } from "@/lib/validasi";

export async function simpanPengaturan(_prevState, formData) {
  const auth = await requireActionRole("admin");
  if (!auth.ok) {
    return { ok: false, pesan: auth.error, errors: {} };
  }

  const hasil = validasiPengaturan(formData);
  if (!hasil.ok) {
    return {
      ok: false,
      pesan: "Periksa kembali isian pengaturan Kulakno.",
      errors: hasil.errors,
    };
  }

  const { supabase, user } = auth;
  const { error } = await supabase.from("pengaturan_toko").upsert(
    {
      id: 1,
      nama: hasil.parsed.nama,
      no_wa: hasil.parsed.no_wa,
      jam_operasional: hasil.parsed.jam_operasional,
      alamat: hasil.parsed.alamat,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (error) {
    return {
      ok: false,
      pesan: "Gagal menyimpan pengaturan toko. Pastikan blok SQL -- US-43 sudah dijalankan.",
      errors: {},
    };
  }

  try {
    await supabase.from("log_aktivitas").insert({
      aktor_user_id: user.id,
      aktor_role: "admin",
      aksi: "ubah_pengaturan_toko",
      target_tabel: "pengaturan_toko",
      target_id: "1",
      catatan: `Pengaturan diperbarui: ${hasil.parsed.nama} (WA ${hasil.parsed.no_wa})`,
    });
  } catch {
    // Abaikan error log.
  }

  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/tentang");
  revalidatePath("/admin/pengaturan");

  return {
    ok: true,
    pesan: "Pengaturan Kulakno berhasil disimpan dan langsung aktif di halaman publik.",
    errors: {},
  };
}

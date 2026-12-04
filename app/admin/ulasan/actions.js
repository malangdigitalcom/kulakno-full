"use server";

import { revalidatePath } from "next/cache";
import { requireActionRole } from "@/lib/supabase/server";

async function ubahTampilUlasan(ulasanId, tampil) {
  const auth = await requireActionRole("admin");
  if (!auth.ok) return { ok: false, error: auth.error };

  const id = Number(ulasanId);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return { ok: false, error: "ID ulasan tidak valid." };
  }

  const { supabase, user } = auth;
  const { data: ulasan, error: errCari } = await supabase
    .from("ulasan")
    .select("id, produk_id")
    .eq("id", id)
    .maybeSingle();

  if (errCari || !ulasan) {
    return { ok: false, error: "Ulasan tidak ditemukan." };
  }

  const { error } = await supabase.from("ulasan").update({ tampil }).eq("id", id);
  if (error) {
    return { ok: false, error: "Gagal memperbarui status ulasan." };
  }

  try {
    await supabase.from("log_aktivitas").insert({
      aktor_user_id: user.id,
      aktor_role: "admin",
      aksi: tampil ? "tampilkan_ulasan" : "sembunyikan_ulasan",
      target_tabel: "ulasan",
      target_id: String(id),
      catatan: `Ulasan #${id} ${tampil ? "ditampilkan" : "disembunyikan"}`,
    });
  } catch {
    // Abaikan error log.
  }

  revalidatePath("/admin/ulasan");
  revalidatePath("/");
  if (ulasan.produk_id) {
    revalidatePath(`/produk/${ulasan.produk_id}`);
  }
  return { ok: true };
}

export async function sembunyikanUlasan(ulasanId) {
  return ubahTampilUlasan(ulasanId, false);
}

export async function tampilkanUlasan(ulasanId) {
  return ubahTampilUlasan(ulasanId, true);
}

export async function hapusUlasan(ulasanId) {
  const auth = await requireActionRole("admin");
  if (!auth.ok) return { ok: false, error: auth.error };

  const id = Number(ulasanId);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return { ok: false, error: "ID ulasan tidak valid." };
  }

  const { supabase, user } = auth;
  const { data: ulasan } = await supabase
    .from("ulasan")
    .select("id, produk_id")
    .eq("id", id)
    .maybeSingle();

  if (!ulasan) {
    return { ok: false, error: "Ulasan tidak ditemukan." };
  }

  const { error } = await supabase.from("ulasan").delete().eq("id", id);
  if (error) {
    return { ok: false, error: "Gagal menghapus ulasan." };
  }

  try {
    await supabase.from("log_aktivitas").insert({
      aktor_user_id: user.id,
      aktor_role: "admin",
      aksi: "hapus_ulasan",
      target_tabel: "ulasan",
      target_id: String(id),
      catatan: `Ulasan #${id} dihapus`,
    });
  } catch {
    // Abaikan error log.
  }

  revalidatePath("/admin/ulasan");
  revalidatePath("/");
  if (ulasan.produk_id) {
    revalidatePath(`/produk/${ulasan.produk_id}`);
  }
  return { ok: true };
}

"use server";

import { revalidatePath } from "next/cache";
import { buatSlug } from "@/lib/slug";
import { requireActionRole } from "@/lib/supabase/server";
import { validasiKategori } from "@/lib/validasi";

export async function tambahKategori(stateSebelumnya, formData) {
  const auth = await requireActionRole("admin");
  if (!auth.ok) {
    return { error: auth.error, sukses: null };
  }

  const cek = validasiKategori(formData.get("nama"));
  if (!cek.ok) {
    return { error: cek.error, sukses: null };
  }
  const nama = cek.nama;

  const { supabase } = auth;

  const { data: semua } = await supabase.from("kategori").select("id, nama, slug");
  const duplikat = (semua ?? []).some((k) => k.nama.toLowerCase() === nama.toLowerCase());
  if (duplikat) {
    return { error: `Kategori "${nama}" sudah terdaftar.`, sukses: null };
  }

  const slugDasar = buatSlug(nama);
  const slugTerpakai = new Set((semua ?? []).map((k) => k.slug));
  let slug = slugDasar;
  let nomor = 2;
  while (slugTerpakai.has(slug)) {
    slug = `${slugDasar}-${nomor}`;
    nomor += 1;
  }

  const { error } = await supabase.from("kategori").insert({
    nama,
    slug,
    urutan: (semua ?? []).length + 1,
  });

  if (error) {
    return { error: "Gagal menambahkan kategori ke database.", sukses: null };
  }

  revalidatePath("/admin/kategori");
  revalidatePath("/");
  revalidatePath("/umkm");
  return { error: null, sukses: `Kategori "${nama}" berhasil ditambahkan.` };
}

export async function ubahKategori(idKategori, stateSebelumnya, formData) {
  const auth = await requireActionRole("admin");
  if (!auth.ok) {
    return { error: auth.error, sukses: null };
  }

  const id = Number(idKategori);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return { error: "ID kategori tidak valid.", sukses: null };
  }

  const nama = String(formData.get("nama") ?? "").trim();
  if (!nama) {
    return { error: "Nama kategori wajib diisi.", sukses: null };
  }
  if (nama.length > 40) {
    return { error: "Nama kategori maksimal 40 karakter.", sukses: null };
  }

  const { supabase } = auth;
  const { data: semua } = await supabase.from("kategori").select("id, nama, slug");
  const slugDasar = buatSlug(nama);
  const slugTerpakai = new Set((semua ?? []).filter((k) => k.id !== id).map((k) => k.slug));
  let slug = slugDasar;
  let nomor = 2;
  while (slugTerpakai.has(slug)) {
    slug = `${slugDasar}-${nomor}`;
    nomor += 1;
  }

  const { error } = await supabase.rpc("ubah_nama_kategori", {
    p_id: id,
    p_nama: nama,
    p_slug: slug,
  });

  if (error) {
    return { error: error.message || "Gagal mengubah nama kategori.", sukses: null };
  }

  revalidatePath("/admin/kategori");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/umkm");
  return { error: null, sukses: `Kategori diperbarui menjadi "${nama}".` };
}

export async function hapusKategori(idKategori) {
  const auth = await requireActionRole("admin");
  if (!auth.ok) {
    return { ok: false, error: auth.error };
  }

  const id = Number(idKategori);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return { ok: false, error: "ID kategori tidak valid." };
  }

  const { supabase } = auth;
  const { data: kat } = await supabase
    .from("kategori")
    .select("id, nama")
    .eq("id", id)
    .maybeSingle();

  if (!kat) {
    return { ok: false, error: "Kategori tidak ditemukan." };
  }

  const { count } = await supabase
    .from("produk")
    .select("id", { count: "exact", head: true })
    .eq("kategori", kat.nama);

  if ((count ?? 0) > 0) {
    return {
      ok: false,
      error: `Kategori "${kat.nama}" masih dipakai oleh ${count} produk, sehingga tidak dapat dihapus.`,
    };
  }

  const { error } = await supabase.from("kategori").delete().eq("id", id);
  if (error) {
    return { ok: false, error: "Gagal menghapus kategori." };
  }

  revalidatePath("/admin/kategori");
  revalidatePath("/");
  revalidatePath("/umkm");
  return { ok: true, message: `Kategori "${kat.nama}" berhasil dihapus.` };
}

"use server";

import { revalidatePath } from "next/cache";
import { requireActionRole } from "@/lib/supabase/server";
import { hapusFotoStorageJikaAman, uploadFoto } from "@/lib/upload-foto";
import { validasiBanner } from "@/lib/validasi";

function bersihkanTautan(url) {
  const t = String(url ?? "").trim();
  if (!t) return null;
  if (t.startsWith("https://") || (t.startsWith("/") && !t.startsWith("//"))) {
    return t;
  }
  return null;
}

export async function simpanBanner(_prevState, formData) {
  const cek = await requireActionRole("admin");
  if (!cek.ok) {
    return { ok: false, pesan: cek.error, errors: {} };
  }

  const idRaw = String(formData.get("id") ?? "").trim();
  const id = idRaw ? Number(idRaw) : null;
  if (idRaw && (!Number.isSafeInteger(id) || id <= 0)) {
    return { ok: false, pesan: "ID banner tidak valid.", errors: {} };
  }

  const hasil = validasiBanner(formData);
  if (!hasil.ok) {
    return {
      ok: false,
      pesan: "Periksa kembali isian formulir banner.",
      errors: hasil.errors,
    };
  }

  const urutanRaw = Number.parseInt(String(formData.get("urutan") ?? "0"), 10);
  const urutan = Number.isFinite(urutanRaw) && urutanRaw >= 0 ? urutanRaw : 0;
  const aktif = formData.get("aktif") === "on" || formData.get("aktif") === "true";

  const fileFoto = formData.get("foto");
  let gambarUrl = hasil.parsed.gambar_url || null;
  let urlLamaUntukHapus = null;

  if (id) {
    const { data: lama } = await cek.supabase
      .from("banner")
      .select("id, gambar_url")
      .eq("id", id)
      .maybeSingle();
    if (!lama) {
      return { ok: false, pesan: "Banner tidak ditemukan.", errors: {} };
    }
    urlLamaUntukHapus = lama.gambar_url || null;
    if (!gambarUrl && lama.gambar_url && formData.get("hapus_gambar") !== "on") {
      gambarUrl = lama.gambar_url;
    }
  }

  if (fileFoto && typeof fileFoto === "object" && fileFoto.size > 0) {
    const unggah = await uploadFoto(fileFoto, "banner");
    if (!unggah.ok) {
      return {
        ok: false,
        pesan: unggah.error,
        errors: { foto: unggah.error },
      };
    }
    gambarUrl = unggah.url;
  }

  const payload = {
    judul: hasil.parsed.judul,
    teks: hasil.parsed.teks || null,
    gambar_url: gambarUrl,
    tautan: bersihkanTautan(hasil.parsed.tautan),
    aktif,
    urutan,
  };

  if (id) {
    const { error } = await cek.supabase.from("banner").update(payload).eq("id", id);
    if (error) {
      return { ok: false, pesan: "Gagal memperbarui banner.", errors: {} };
    }
    if (urlLamaUntukHapus && urlLamaUntukHapus !== gambarUrl) {
      await hapusFotoStorageJikaAman(urlLamaUntukHapus);
    }
  } else {
    const { error } = await cek.supabase.from("banner").insert(payload);
    if (error) {
      return { ok: false, pesan: "Gagal menyimpan banner baru.", errors: {} };
    }
  }

  revalidatePath("/");
  revalidatePath("/admin/banner");
  return {
    ok: true,
    pesan: id ? "Banner berhasil diperbarui." : "Banner baru berhasil ditambahkan.",
    errors: {},
  };
}

export async function toggleStatusBanner(id, aktifBaru) {
  const cek = await requireActionRole("admin");
  if (!cek.ok) {
    return { ok: false, pesan: cek.error };
  }

  const idAngka = Number(id);
  if (!Number.isSafeInteger(idAngka) || idAngka <= 0) {
    return { ok: false, pesan: "ID banner tidak valid." };
  }

  const { error } = await cek.supabase
    .from("banner")
    .update({ aktif: Boolean(aktifBaru) })
    .eq("id", idAngka);

  if (error) {
    return { ok: false, pesan: "Gagal mengubah status banner." };
  }

  revalidatePath("/");
  revalidatePath("/admin/banner");
  return { ok: true, pesan: aktifBaru ? "Banner diaktifkan." : "Banner dinonaktifkan." };
}

export async function hapusBanner(id) {
  const cek = await requireActionRole("admin");
  if (!cek.ok) {
    return { ok: false, pesan: cek.error };
  }

  const idAngka = Number(id);
  if (!Number.isSafeInteger(idAngka) || idAngka <= 0) {
    return { ok: false, pesan: "ID banner tidak valid." };
  }

  const { data: lama } = await cek.supabase
    .from("banner")
    .select("gambar_url")
    .eq("id", idAngka)
    .maybeSingle();

  const { error } = await cek.supabase.from("banner").delete().eq("id", idAngka);
  if (error) {
    return { ok: false, pesan: "Gagal menghapus banner." };
  }

  if (lama?.gambar_url) {
    await hapusFotoStorageJikaAman(lama.gambar_url);
  }

  revalidatePath("/");
  revalidatePath("/admin/banner");
  return { ok: true, pesan: "Banner berhasil dihapus." };
}

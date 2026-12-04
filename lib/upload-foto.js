import "server-only";
import { randomUUID } from "node:crypto";
import { buatClientAdmin } from "@/lib/supabase/admin";

const MAKS_UKURAN_BYTE = 2 * 1024 * 1024;
const BUCKET_FOTO = "foto-produk";
const TIPE_DIIZINKAN = new Set(["image/jpeg", "image/png", "image/webp"]);

function deteksiTipeDariMagicBytes(buf) {
  if (buf.length < 12) return null;

  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }

  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { mime: "image/png", ext: "png" };
  }

  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return { mime: "image/webp", ext: "webp" };
  }

  return null;
}

export async function uploadFoto(file, folder = "produk") {
  if (!file || typeof file.arrayBuffer !== "function" || file.size === 0) {
    return { ok: false, error: "File foto tidak boleh kosong.", url: null };
  }

  if (file.size > MAKS_UKURAN_BYTE) {
    return {
      ok: false,
      error: "Ukuran file foto melebihi batas maksimal 2 MB.",
      url: null,
    };
  }

  const mimeKlien = String(file.type ?? "").toLowerCase();
  if (mimeKlien && !TIPE_DIIZINKAN.has(mimeKlien)) {
    return {
      ok: false,
      error: "Format file tidak didukung. Gunakan gambar JPG, PNG, atau WebP.",
      url: null,
    };
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const info = deteksiTipeDariMagicBytes(buffer);

  if (!info) {
    return {
      ok: false,
      error: "Isi file bukan gambar JPG, PNG, atau WebP yang valid.",
      url: null,
    };
  }

  const folderAman = String(folder || "produk").replace(/[^a-z0-9/_-]/gi, "");
  const pathObjek = `${folderAman}/${randomUUID()}.${info.ext}`;

  try {
    const supabaseAdmin = buatClientAdmin();
    const { error } = await supabaseAdmin.storage
      .from(BUCKET_FOTO)
      .upload(pathObjek, buffer, {
        contentType: info.mime,
        upsert: false,
      });

    if (error) {
      return {
        ok: false,
        error: "Gagal mengunggah foto ke penyimpanan server. Pastikan bucket foto-produk tersedia.",
        url: null,
      };
    }

    const { data } = supabaseAdmin.storage.from(BUCKET_FOTO).getPublicUrl(pathObjek);
    return {
      ok: true,
      error: null,
      url: data?.publicUrl ?? null,
    };
  } catch (err) {
    return {
      ok: false,
      error: err?.message?.startsWith("Konfigurasi Supabase")
        ? err.message
        : "Gagal terhubung ke layanan penyimpanan foto.",
      url: null,
    };
  }
}

export async function hapusFotoStorageJikaAman(urlLama) {
  const teks = String(urlLama ?? "").trim();
  const baseUrl = String(process.env.SUPABASE_URL ?? "").trim().replace(/\/$/, "");
  if (!teks || !baseUrl) return;

  const prefix = `${baseUrl}/storage/v1/object/public/${BUCKET_FOTO}/`;
  if (!teks.startsWith(prefix)) return;

  const pathObjek = teks.slice(prefix.length);
  if (!pathObjek || pathObjek.includes("..")) return;

  try {
    const supabaseAdmin = buatClientAdmin();
    await supabaseAdmin.storage.from(BUCKET_FOTO).remove([pathObjek]);
  } catch {
    // Abaikan kegagalan hapus file lama agar update produk tetap lancar.
  }
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { panggilGemini, sanitasiTeksTanpaSupplier } from "@/lib/gemini";
import { requireActionRole } from "@/lib/supabase/server";

const batasRateAiPerUser = new Map();

function normalisasiAngkaBulat(nilai) {
  const bersih = String(nilai ?? "").replace(/[^\d-]/g, "");
  if (!bersih) return NaN;
  return Number.parseInt(bersih, 10);
}

function validasiUrlFoto(nilai) {
  const teks = String(nilai ?? "").trim();
  if (!teks) return "/produk/kopi.svg";
  if (teks.startsWith("/")) return teks;
  if (/^https?:\/\//i.test(teks)) return teks;
  return null;
}

function ambilDaftarFotoTambahan(formData) {
  const mentah = formData.getAll("foto_tambahan");
  const hasil = [];
  const unik = new Set();

  for (const item of mentah) {
    const teks = String(item ?? "").trim();
    if (!teks) continue;
    const urlValid = validasiUrlFoto(teks);
    if (!urlValid) {
      return { error: "Setiap URL foto tambahan harus berupa https:// atau path diawali /.", urls: [] };
    }
    if (!unik.has(urlValid)) {
      unik.add(urlValid);
      hasil.push(urlValid);
    }
  }

  return { error: null, urls: hasil.slice(0, 8) };
}

async function sinkronFotoTambahan(supabase, produkId, urls) {
  try {
    await supabase.from("produk_foto").delete().eq("produk_id", produkId);
    if (urls.length > 0) {
      await supabase.from("produk_foto").insert(
        urls.map((url, idx) => ({
          produk_id: produkId,
          url,
          urutan: idx,
        }))
      );
    }
  } catch {
    // Abaikan bila tabel produk_foto belum dijalankan di Supabase.
  }
}

export async function tambahProduk(stateSebelumnya, formData) {
  const auth = await requireActionRole("supplier");
  if (!auth.ok) {
    return { error: auth.error, errors: {}, values: {} };
  }

  const { supabase, supplier } = auth;
  if (!supplier || supplier.status_verifikasi !== "terverifikasi" || supplier.izin_upload !== true) {
    return {
      error:
        "Akun supplier Anda belum terverifikasi atau izin upload barang belum aktif. Hubungi Admin Kulakno.",
      errors: {},
      values: {},
    };
  }

  const values = {
    nama: String(formData.get("nama") ?? "").trim(),
    kategori: String(formData.get("kategori") ?? "").trim(),
    satuan: String(formData.get("satuan") ?? "").trim(),
    harga: String(formData.get("harga") ?? "").trim(),
    harga_grosir: String(formData.get("harga_grosir") ?? "").trim(),
    target_kuota: String(formData.get("target_kuota") ?? "").trim(),
    dp_persen: String(formData.get("dp_persen") ?? "30").trim() || "30",
    foto_url: String(formData.get("foto_url") ?? "").trim(),
    deskripsi: String(formData.get("deskripsi") ?? "").trim(),
  };

  const errors = {};
  if (!values.nama) errors.nama = "Nama barang wajib diisi.";
  else if (values.nama.length > 120) errors.nama = "Nama barang maksimal 120 karakter.";

  if (!values.kategori) errors.kategori = "Kategori wajib diisi.";
  if (!values.satuan) errors.satuan = "Satuan wajib diisi.";

  const harga = normalisasiAngkaBulat(values.harga);
  const hargaGrosir = normalisasiAngkaBulat(values.harga_grosir);
  const targetKuota = normalisasiAngkaBulat(values.target_kuota);
  const dpPersen = normalisasiAngkaBulat(values.dp_persen);

  if (!Number.isFinite(harga) || harga <= 0) {
    errors.harga = "Harga normal harus berupa angka bulat positif.";
  }
  if (!Number.isFinite(hargaGrosir) || hargaGrosir <= 0) {
    errors.harga_grosir = "Harga grosir harus berupa angka bulat positif.";
  } else if (Number.isFinite(harga) && hargaGrosir > harga) {
    errors.harga_grosir = "Harga grosir tidak boleh lebih mahal dari harga normal.";
  }
  if (!Number.isFinite(targetKuota) || targetKuota <= 0) {
    errors.target_kuota = "Target kuota 100% harus lebih dari 0.";
  }
  if (!Number.isFinite(dpPersen) || dpPersen < 0 || dpPersen > 100) {
    errors.dp_persen = "Persentase DP harus antara 0 sampai 100.";
  }

  const fotoUrl = validasiUrlFoto(values.foto_url);
  if (!fotoUrl) {
    errors.foto_url = "Link foto harus berupa URL https:// atau path internal yang diawali /.";
  }
  const fotoTambahan = ambilDaftarFotoTambahan(formData);
  if (fotoTambahan.error) {
    errors.foto_tambahan = fotoTambahan.error;
  }

  if (Object.keys(errors).length > 0) {
    return {
      error: "Periksa kembali isian formulir yang masih salah.",
      errors,
      values,
    };
  }

  const { data: produkBaru, error } = await supabase
    .from("produk")
    .insert({
      supplier_id: supplier.id,
      nama: values.nama,
      kategori: values.kategori,
      satuan: values.satuan,
      harga,
      harga_grosir: hargaGrosir,
      target_kuota: targetKuota,
      kuota_terkumpul: 0,
      dp_persen: dpPersen,
      foto_url: fotoUrl,
      deskripsi: values.deskripsi,
      status_tayang: "menunggu_izin",
    })
    .select("id")
    .single();

  if (error) {
    return {
      error: "Gagal menyimpan barang ke database. Pastikan data valid dan coba lagi.",
      errors: {},
      values,
    };
  }

  if (produkBaru?.id && fotoTambahan.urls.length > 0) {
    await sinkronFotoTambahan(supabase, produkBaru.id, fotoTambahan.urls);
  }

  revalidatePath("/supplier");
  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/supplier");
}

export async function ubahProduk(produkId, stateSebelumnya, formData) {
  const auth = await requireActionRole("supplier");
  if (!auth.ok) {
    return { error: auth.error, errors: {}, values: {} };
  }

  const { supabase, supplier } = auth;
  if (!supplier || supplier.status_verifikasi !== "terverifikasi" || supplier.izin_upload !== true) {
    return {
      error:
        "Akun supplier Anda belum terverifikasi atau izin upload barang belum aktif. Hubungi Admin Kulakno.",
      errors: {},
      values: {},
    };
  }

  const idProduk = Number(produkId);
  if (!Number.isSafeInteger(idProduk) || idProduk <= 0) {
    return { error: "ID barang tidak valid.", errors: {}, values: {} };
  }

  const { data: produkLama, error: errCari } = await supabase
    .from("produk")
    .select("id, supplier_id, nama, kategori, satuan, harga, harga_grosir, target_kuota, kuota_terkumpul, dp_persen, foto_url, deskripsi, status_tayang")
    .eq("id", idProduk)
    .eq("supplier_id", supplier.id)
    .maybeSingle();

  if (errCari || !produkLama) {
    return {
      error: "Barang tidak ditemukan atau Anda tidak memiliki akses untuk mengubah barang ini.",
      errors: {},
      values: {},
    };
  }

  const terkunci = produkLama.status_tayang === "kuota_tercapai";

  const values = {
    nama: terkunci ? produkLama.nama : String(formData.get("nama") ?? "").trim(),
    kategori: terkunci ? produkLama.kategori : String(formData.get("kategori") ?? "").trim(),
    satuan: terkunci ? produkLama.satuan : String(formData.get("satuan") ?? "").trim(),
    harga: terkunci ? String(produkLama.harga) : String(formData.get("harga") ?? "").trim(),
    harga_grosir: terkunci
      ? String(produkLama.harga_grosir)
      : String(formData.get("harga_grosir") ?? "").trim(),
    target_kuota: terkunci
      ? String(produkLama.target_kuota)
      : String(formData.get("target_kuota") ?? "").trim(),
    dp_persen: String(produkLama.dp_persen ?? 30),
    foto_url: String(formData.get("foto_url") ?? "").trim(),
    deskripsi: String(formData.get("deskripsi") ?? "").trim(),
  };

  const errors = {};
  const fotoUrl = validasiUrlFoto(values.foto_url);
  if (!fotoUrl) {
    errors.foto_url = "Link foto harus berupa URL https:// atau path internal yang diawali /.";
  }
  const fotoTambahan = ambilDaftarFotoTambahan(formData);
  if (fotoTambahan.error) {
    errors.foto_tambahan = fotoTambahan.error;
  }

  let dataUpdate;

  if (terkunci) {
    if (Object.keys(errors).length > 0) {
      return {
        error: "Periksa kembali isian formulir yang masih salah.",
        errors,
        values,
      };
    }
    dataUpdate = {
      foto_url: fotoUrl,
      deskripsi: values.deskripsi,
    };
  } else {
    if (!values.nama) errors.nama = "Nama barang wajib diisi.";
    else if (values.nama.length > 120) errors.nama = "Nama barang maksimal 120 karakter.";

    if (!values.kategori) errors.kategori = "Kategori wajib diisi.";
    if (!values.satuan) errors.satuan = "Satuan wajib diisi.";

    const harga = normalisasiAngkaBulat(values.harga);
    const hargaGrosir = normalisasiAngkaBulat(values.harga_grosir);
    const targetKuota = normalisasiAngkaBulat(values.target_kuota);

    if (!Number.isFinite(harga) || harga <= 0) {
      errors.harga = "Harga normal harus berupa angka bulat positif.";
    }
    if (!Number.isFinite(hargaGrosir) || hargaGrosir <= 0) {
      errors.harga_grosir = "Harga grosir harus berupa angka bulat positif.";
    } else if (Number.isFinite(harga) && hargaGrosir > harga) {
      errors.harga_grosir = "Harga grosir tidak boleh lebih mahal dari harga normal.";
    }
    if (!Number.isFinite(targetKuota) || targetKuota <= 0) {
      errors.target_kuota = "Target kuota 100% harus lebih dari 0.";
    } else if (targetKuota < (produkLama.kuota_terkumpul ?? 0)) {
      errors.target_kuota = `Target kuota tidak boleh lebih kecil dari kuota terkumpul saat ini (${produkLama.kuota_terkumpul} slot sudah dikunci DP).`;
    }

    if (Object.keys(errors).length > 0) {
      return {
        error: "Periksa kembali isian formulir yang masih salah.",
        errors,
        values,
      };
    }

    dataUpdate = {
      nama: values.nama,
      kategori: values.kategori,
      satuan: values.satuan,
      harga,
      harga_grosir: hargaGrosir,
      target_kuota: targetKuota,
      foto_url: fotoUrl,
      deskripsi: values.deskripsi,
    };
  }

  const { error: errUpdate } = await supabase
    .from("produk")
    .update(dataUpdate)
    .eq("id", idProduk)
    .eq("supplier_id", supplier.id);

  if (errUpdate) {
    return {
      error: "Gagal menyimpan perubahan barang. Periksa kembali data Anda.",
      errors: {},
      values,
    };
  }

  await sinkronFotoTambahan(supabase, idProduk, fotoTambahan.urls);

  revalidatePath("/supplier");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath(`/produk/${idProduk}`);
  redirect("/supplier");
}

export async function hapusProduk(produkId) {
  const auth = await requireActionRole("supplier");
  if (!auth.ok) {
    return { ok: false, error: auth.error };
  }

  const { supabase, supplier } = auth;
  if (!supplier || supplier.status_verifikasi !== "terverifikasi" || supplier.izin_upload !== true) {
    return {
      ok: false,
      error: "Akun supplier Anda belum terverifikasi atau izin upload dinonaktifkan.",
    };
  }

  const idProduk = Number(produkId);
  if (!Number.isSafeInteger(idProduk) || idProduk <= 0) {
    return { ok: false, error: "ID barang tidak valid." };
  }

  const { data: produk } = await supabase
    .from("produk")
    .select("id, nama, supplier_id")
    .eq("id", idProduk)
    .eq("supplier_id", supplier.id)
    .maybeSingle();

  if (!produk) {
    return { ok: false, error: "Barang tidak ditemukan atau bukan milik Anda." };
  }

  const { error } = await supabase
    .from("produk")
    .delete()
    .eq("id", idProduk)
    .eq("supplier_id", supplier.id);

  if (error) {
    if (error.code === "23503") {
      return {
        ok: false,
        error: "Barang sudah punya PO, nonaktifkan saja (minta Admin Kulakno menonaktifkan status tayang).",
      };
    }
    return {
      ok: false,
      error: "Gagal menghapus barang dari database. Silakan coba lagi.",
    };
  }

  revalidatePath("/supplier");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath(`/produk/${idProduk}`);

  return {
    ok: true,
    message: `Barang "${produk.nama}" berhasil dihapus.`,
  };
}

export async function buatDeskripsiAI(stateSebelumnya, formData) {
  const auth = await requireActionRole(["supplier", "admin"]);
  if (!auth.ok) {
    return { error: auth.error, deskripsi: null };
  }

  const { user, profil, supplier } = auth;
  if (
    profil.role === "supplier" &&
    (!supplier || supplier.status_verifikasi !== "terverifikasi" || supplier.izin_upload !== true)
  ) {
    return {
      error: "Hanya supplier terverifikasi dengan izin upload aktif yang dapat memakai generator AI.",
      deskripsi: null,
    };
  }

  const nama = String(formData.get("nama") ?? "").trim();
  const kategori = String(formData.get("kategori") ?? "").trim();
  const satuan = String(formData.get("satuan") ?? "").trim();
  const keunggulan = String(formData.get("keunggulan_grosir") ?? "").trim();

  if (nama.length < 3 || nama.length > 120) {
    return {
      error: "Isi nama barang (3–120 karakter) terlebih dahulu sebelum membuat deskripsi AI.",
      deskripsi: null,
    };
  }
  if (!kategori || kategori.length > 60) {
    return {
      error: "Isi kategori barang terlebih dahulu.",
      deskripsi: null,
    };
  }

  const sekarang = Date.now();
  const riwayat = (batasRateAiPerUser.get(user.id) ?? []).filter((t) => sekarang - t < 5 * 60 * 1000);
  if (riwayat.length >= 10) {
    return {
      error: "Terlalu banyak permintaan deskripsi AI. Tunggu beberapa menit sebelum mencoba lagi.",
      deskripsi: null,
    };
  }
  riwayat.push(sekarang);
  batasRateAiPerUser.set(user.id, riwayat);

  const systemInstruction =
    "Kamu asisten katalog Kulakno (platform group-buying bahan baku & kemasan kuliner UMKM Malang). " +
    "Tulis tepat 2-3 kalimat deskripsi produk yang informatif dan profesional dalam bahasa Indonesia. " +
    "Sebutkan manfaat efisiensi harga grosir ketika kuota kolektif mencapai 100%. " +
    "DILARANG KERAS menyebut merek dagang tertentu, nama supplier, nama pabrik, nama usaha pemasok, nomor telepon/WhatsApp, tautan, atau alamat gudang.";

  const prompt = [
    `Nama bahan baku/kemasan: ${nama}`,
    `Kategori: ${kategori}`,
    satuan ? `Satuan: ${satuan}` : "",
    keunggulan ? `Catatan keunggulan: ${keunggulan.slice(0, 200)}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const hasil = await panggilGemini({ systemInstruction, prompt, timeoutMs: 15000 });
  if (!hasil.ok) {
    return { error: hasil.error, deskripsi: null };
  }

  const deskripsiBersih = sanitasiTeksTanpaSupplier(hasil.text, supplier?.nama_usaha);
  return { error: null, deskripsi: deskripsiBersih };
}

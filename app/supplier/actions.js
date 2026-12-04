"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireActionRole } from "@/lib/supabase/server";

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

  if (Object.keys(errors).length > 0) {
    return {
      error: "Periksa kembali isian formulir yang masih salah.",
      errors,
      values,
    };
  }

  const { error } = await supabase.from("produk").insert({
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
  });

  if (error) {
    return {
      error: "Gagal menyimpan barang ke database. Pastikan data valid dan coba lagi.",
      errors: {},
      values,
    };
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

  revalidatePath("/supplier");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath(`/produk/${idProduk}`);
  redirect("/supplier");
}

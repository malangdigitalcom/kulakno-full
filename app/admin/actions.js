"use server";

import { revalidatePath } from "next/cache";
import {
  gantiPasswordPengguna,
  keluarPengguna,
  loginPengguna,
} from "@/app/actions/auth";
import { requireActionRole } from "@/lib/supabase/server";

export async function loginAdmin(stateSebelumnya, formData) {
  return loginPengguna(stateSebelumnya, formData);
}

export async function keluarAdmin() {
  return keluarPengguna();
}

export async function gantiPasswordAdmin(stateSebelumnya, formData) {
  return gantiPasswordPengguna(stateSebelumnya, formData);
}

export async function ubahStatusTayang(produkId, statusTujuan) {
  const auth = await requireActionRole("admin");
  if (!auth.ok) {
    return { ok: false, error: auth.error };
  }

  const idProduk = Number(produkId);
  if (!Number.isSafeInteger(idProduk) || idProduk <= 0) {
    return { ok: false, error: "ID produk tidak valid." };
  }

  if (statusTujuan !== "aktif" && statusTujuan !== "nonaktif") {
    return { ok: false, error: "Status tayang tujuan tidak valid." };
  }

  const { supabase, user } = auth;
  const { data: produk, error: errCari } = await supabase
    .from("produk")
    .select("id, nama, supplier_id, target_kuota, kuota_terkumpul, status_tayang")
    .eq("id", idProduk)
    .maybeSingle();

  if (errCari || !produk) {
    return { ok: false, error: "Produk tidak ditemukan." };
  }

  let statusFinal = statusTujuan;

  if (statusTujuan === "aktif") {
    if (produk.supplier_id) {
      const { data: sup } = await supabase
        .from("profil_supplier")
        .select("status_verifikasi, izin_upload")
        .eq("id", produk.supplier_id)
        .maybeSingle();

      if (!sup || sup.status_verifikasi !== "terverifikasi" || sup.izin_upload !== true) {
        return {
          ok: false,
          error:
            "Tidak dapat menayangkan barang karena supplier pemilik belum terverifikasi atau izin upload masih nonaktif.",
        };
      }
    }

    if ((produk.kuota_terkumpul ?? 0) >= (produk.target_kuota ?? 1)) {
      statusFinal = "kuota_tercapai";
    }
  }

  const { error: errUpdate } = await supabase
    .from("produk")
    .update({ status_tayang: statusFinal })
    .eq("id", idProduk);

  if (errUpdate) {
    return { ok: false, error: "Gagal mengubah status tayang produk." };
  }

  try {
    await supabase.from("log_aktivitas").insert({
      aktor_user_id: user.id,
      aktor_role: "admin",
      aksi: statusFinal === "nonaktif" ? "nonaktifkan_produk" : "aktifkan_produk",
      target_tabel: "produk",
      target_id: String(idProduk),
      catatan: `Status tayang "${produk.nama}" diubah menjadi ${statusFinal}`,
    });
  } catch {
    // Abaikan kegagalan log agar perubahan status tetap tersimpan.
  }

  revalidatePath("/admin");
  revalidatePath("/admin/produk");
  revalidatePath("/supplier");
  revalidatePath("/");
  revalidatePath(`/produk/${idProduk}`);

  return {
    ok: true,
    status: statusFinal,
    message: `Status "${produk.nama}" diubah menjadi ${statusFinal}.`,
  };
}

"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { buatHashKunciRequest, cekDanCatatRateLimit } from "@/lib/rate-limit";
import { buatClientAdmin } from "@/lib/supabase/admin";
import { ambilSesiPengguna } from "@/lib/supabase/server";

export async function kirimUlasan(produkId, stateSebelumnya, formData) {
  const idProduk = Number(produkId);
  if (!Number.isSafeInteger(idProduk) || idProduk <= 0) {
    return { ok: false, error: "Produk tidak valid.", errors: {} };
  }

  const honeypot = String(formData.get("website_hp") ?? "").trim();
  if (honeypot) {
    return { ok: false, error: "Permintaan ditolak.", errors: {} };
  }

  const namaInput = String(formData.get("nama") ?? "").trim();
  const rating = Number.parseInt(String(formData.get("rating") ?? "0"), 10);
  const komentar = String(formData.get("komentar") ?? "").trim();

  let nama = namaInput;
  let terverifikasiPo = false;

  try {
    const sesi = await ambilSesiPengguna();
    if (sesi?.user && sesi?.profil?.role === "umkm" && sesi?.profil?.aktif) {
      if (sesi.profil.nama_lengkap && !nama) {
        nama = sesi.profil.nama_lengkap.slice(0, 50);
      }
      const { count } = await sesi.supabase
        .from("po_pesanan")
        .select("id", { count: "exact", head: true })
        .eq("umkm_user_id", sesi.user.id)
        .eq("produk_id", idProduk);
      if ((count ?? 0) > 0) {
        terverifikasiPo = true;
      }
    }
  } catch {
    // Pengunjung anonim tetap bisa mengirim ulasan.
  }

  const errors = {};
  if (!nama || nama.length > 50) {
    errors.nama = "Nama wajib diisi (maksimal 50 karakter).";
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = "Pilih rating antara 1 sampai 5 bintang.";
  }
  if (komentar.length < 10 || komentar.length > 500) {
    errors.komentar = "Komentar harus 10 sampai 500 karakter.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, error: "Periksa kembali isian ulasan Anda.", errors };
  }

  const cookieStore = await cookies();
  const lastSubmit = Number(cookieStore.get("kulakno_ulasan_cd")?.value ?? 0);
  if (lastSubmit && Date.now() - lastSubmit < 30 * 1000) {
    return {
      ok: false,
      error: "Mohon tunggu 30 detik sebelum mengirim ulasan berikutnya.",
      errors: {},
    };
  }

  const kunci = await buatHashKunciRequest("ulasan");
  const batas = await cekDanCatatRateLimit({
    kunci,
    jenis: "ulasan",
    maks: 3,
    jendelaDetik: 3600,
  });

  if (!batas.diizinkan) {
    return {
      ok: false,
      error: "Batas pengiriman ulasan (maksimal 3 per jam) tercapai. Coba lagi nanti.",
      errors: {},
    };
  }

  try {
    const supabaseAdmin = buatClientAdmin();
    const { data: prod } = await supabaseAdmin
      .from("produk")
      .select("id, status_tayang")
      .eq("id", idProduk)
      .in("status_tayang", ["aktif", "kuota_tercapai"])
      .maybeSingle();

    if (!prod) {
      return { ok: false, error: "Produk tidak ditemukan atau belum tayang.", errors: {} };
    }

    const { error } = await supabaseAdmin.from("ulasan").insert({
      produk_id: idProduk,
      nama,
      rating,
      komentar,
      terverifikasi_po: terverifikasiPo,
      tampil: true,
    });

    if (error) {
      return {
        ok: false,
        error: "Gagal menyimpan ulasan. Pastikan blok SQL -- US-38 sudah dijalankan.",
        errors: {},
      };
    }

    cookieStore.set("kulakno_ulasan_cd", String(Date.now()), {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60,
      path: "/",
    });

    revalidatePath(`/produk/${idProduk}`);
    revalidatePath("/");
    revalidatePath("/admin/ulasan");

    return {
      ok: true,
      error: null,
      errors: {},
      sukses: "Terima kasih, ulasan Anda telah dipublikasikan.",
    };
  } catch {
    return { ok: false, error: "Gagal terhubung ke server.", errors: {} };
  }
}

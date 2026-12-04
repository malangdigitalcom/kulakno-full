import "server-only";
import { cache } from "react";
import { buatClientPublik } from "@/lib/supabase/server";
import { toko } from "@/lib/toko";

export const ambilPengaturan = cache(async () => {
  const bawaan = {
    nama: toko.nama,
    no_wa: String(toko.nomorWhatsApp).replace(/\D/g, ""),
    jam_operasional: toko.jamBuka,
    alamat: toko.alamat,
    tagline: toko.tagline,
    updated_at: null,
  };

  try {
    const supabase = buatClientPublik();
    const { data, error } = await supabase
      .from("pengaturan_toko")
      .select("nama, no_wa, jam_operasional, alamat, updated_at")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) {
      return bawaan;
    }

    return {
      nama: data.nama || bawaan.nama,
      no_wa: String(data.no_wa || bawaan.no_wa).replace(/\D/g, ""),
      jam_operasional: data.jam_operasional || bawaan.jam_operasional,
      alamat: data.alamat || bawaan.alamat,
      tagline: bawaan.tagline,
      updated_at: data.updated_at ?? null,
    };
  } catch {
    return bawaan;
  }
});

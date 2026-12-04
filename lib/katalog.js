import "server-only";
import { cache } from "react";
import { escapePolaLike, KOLOM_PRODUK_PUBLIK } from "@/lib/produk";
import { buatClientAdmin } from "@/lib/supabase/admin";
import { buatClientPublik } from "@/lib/supabase/server";

export const ambilDetailProdukPublik = cache(async (idRaw) => {
  const idText = String(idRaw ?? "").trim();
  if (!/^\d+$/.test(idText)) {
    return { produk: null, error: null, validId: false };
  }
  const idProduk = Number(idText);
  if (!Number.isSafeInteger(idProduk) || idProduk <= 0) {
    return { produk: null, error: null, validId: false };
  }

  try {
    const supabase = buatClientPublik();
    const { data, error } = await supabase
      .from("produk")
      .select(KOLOM_PRODUK_PUBLIK)
      .eq("id", idProduk)
      .in("status_tayang", ["aktif", "kuota_tercapai"])
      .maybeSingle();

    if (error) {
      return {
        produk: null,
        validId: true,
        error:
          "Gagal mengambil detail produk dari database. Silakan muat ulang halaman atau coba lagi nanti.",
      };
    }

    return { produk: data ?? null, validId: true, error: null };
  } catch (err) {
    return {
      produk: null,
      validId: true,
      error: err?.message?.startsWith("Konfigurasi Supabase")
        ? err.message
        : "Gagal terhubung ke database produk. Silakan muat ulang halaman atau coba lagi nanti.",
    };
  }
});

const OPSI_URUTAN = new Set(["rekomendasi", "termurah", "termahal", "terbaru", "kuota"]);

export function normalisasiUrutan(urut) {
  const nilai = String(urut ?? "").trim();
  return OPSI_URUTAN.has(nilai) ? nilai : "rekomendasi";
}

/**
 * Mengembalikan maksimal 3 ID produk dengan total jumlah_slot PO terbanyak.
 * Hanya mengembalikan array angka ID (tanpa data UMKM ataupun identitas supplier).
 */
export async function ambilIdProdukTerlaris(batas = 3) {
  try {
    const supabaseAdmin = buatClientAdmin();
    const { data, error } = await supabaseAdmin
      .from("po_pesanan")
      .select("produk_id, jumlah_slot")
      .neq("status_po", "dibatalkan");

    if (error || !data) return [];

    const totalPerProduk = new Map();
    for (const row of data) {
      if (!row?.produk_id) continue;
      totalPerProduk.set(
        row.produk_id,
        (totalPerProduk.get(row.produk_id) ?? 0) + (Number(row.jumlah_slot) || 0)
      );
    }

    return Array.from(totalPerProduk.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, batas)
      .map(([produkId]) => produkId);
  } catch {
    return [];
  }
}

export async function ambilKatalogPublik({
  q = "",
  kategori = "",
  urut = "rekomendasi",
  halaman = 1,
  perHalaman = 12,
} = {}) {
  const kataKunci = String(q ?? "").trim();
  const kat = String(kategori ?? "").trim();
  const urutanValid = normalisasiUrutan(urut);
  const batas = Math.max(1, Number(perHalaman) || 12);
  const halamanValid = Math.max(1, Number.parseInt(String(halaman ?? "1"), 10) || 1);
  const from = (halamanValid - 1) * batas;
  const to = from + batas - 1;

  try {
    const supabase = buatClientPublik();

    let queryProduk = supabase
      .from("produk")
      .select(KOLOM_PRODUK_PUBLIK, { count: "exact" })
      .in("status_tayang", ["aktif", "kuota_tercapai"]);

    if (kataKunci) {
      queryProduk = queryProduk.ilike("nama", `%${escapePolaLike(kataKunci)}%`);
    }
    if (kat) {
      queryProduk = queryProduk.eq("kategori", kat);
    }

    if (urutanValid === "termurah") {
      queryProduk = queryProduk
        .order("harga_grosir", { ascending: true })
        .order("created_at", { ascending: false });
    } else if (urutanValid === "termahal") {
      queryProduk = queryProduk
        .order("harga_grosir", { ascending: false })
        .order("created_at", { ascending: false });
    } else if (urutanValid === "terbaru") {
      queryProduk = queryProduk.order("created_at", { ascending: false });
    } else if (urutanValid === "kuota") {
      queryProduk = queryProduk
        .order("progres_kuota", { ascending: false })
        .order("created_at", { ascending: false });
    } else {
      queryProduk = queryProduk
        .order("urutan", { ascending: true })
        .order("created_at", { ascending: false });
    }

    queryProduk = queryProduk.range(from, to);

    const [{ data: dataProduk, count, error: errorProduk }, { data: dataKategori }] =
      await Promise.all([
        queryProduk,
        supabase
          .from("produk")
          .select("kategori")
          .in("status_tayang", ["aktif", "kuota_tercapai"])
          .not("kategori", "is", null),
      ]);

    if (errorProduk) {
      return {
        daftarProduk: [],
        daftarKategori: [],
        totalProduk: 0,
        halaman: halamanValid,
        totalHalaman: 1,
        urut: urutanValid,
        pesanError:
          "Gagal mengambil daftar produk dari database. Silakan muat ulang halaman atau coba lagi nanti.",
      };
    }

    const totalProduk = count ?? 0;
    const totalHalaman = Math.max(1, Math.ceil(totalProduk / batas));

    const daftarKategori = Array.from(
      new Set((dataKategori ?? []).map((item) => item.kategori).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b, "id"));

    return {
      daftarProduk: dataProduk ?? [],
      daftarKategori,
      totalProduk,
      halaman: halamanValid,
      totalHalaman,
      urut: urutanValid,
      pesanError: null,
    };
  } catch (err) {
    return {
      daftarProduk: [],
      daftarKategori: [],
      totalProduk: 0,
      halaman: halamanValid,
      totalHalaman: 1,
      urut: urutanValid,
      pesanError: err?.message?.startsWith("Konfigurasi Supabase")
        ? err.message
        : "Gagal terhubung ke database produk. Silakan muat ulang halaman atau coba lagi nanti.",
    };
  }
}

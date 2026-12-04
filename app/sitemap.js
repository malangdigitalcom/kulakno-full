import { ambilSiteUrl } from "@/lib/site";
import { buatClientPublik } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const siteUrl = ambilSiteUrl();
  const entri = [
    {
      url: `${siteUrl}/`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/tentang`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  try {
    const supabase = buatClientPublik();
    const { data: daftarProduk } = await supabase
      .from("produk")
      .select("id, created_at")
      .in("status_tayang", ["aktif", "kuota_tercapai"])
      .order("id", { ascending: true })
      .limit(1000);

    for (const p of daftarProduk ?? []) {
      entri.push({
        url: `${siteUrl}/produk/${p.id}`,
        lastModified: p.created_at ? new Date(p.created_at) : new Date(),
        changeFrequency: "daily",
        priority: 0.8,
      });
    }

    const { data: daftarKategori } = await supabase
      .from("kategori")
      .select("slug")
      .limit(200);

    for (const k of daftarKategori ?? []) {
      if (k?.slug) {
        entri.push({
          url: `${siteUrl}/kategori/${k.slug}`,
          lastModified: new Date(),
          changeFrequency: "weekly",
          priority: 0.7,
        });
      }
    }
  } catch {
    // Tetap kembalikan halaman utama bila DB belum siap.
  }

  return entri;
}

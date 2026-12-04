import { ambilSiteUrl } from "@/lib/site";

export default function robots() {
  const siteUrl = ambilSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/supplier", "/umkm", "/checkout", "/api/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

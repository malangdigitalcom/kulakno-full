export function ambilSiteUrl() {
  const mentah = String(process.env.SITE_URL ?? "").trim();
  if (!mentah) return "http://localhost:3000";
  try {
    const parsed = new URL(mentah.startsWith("http") ? mentah : `https://${mentah}`);
    return parsed.origin;
  } catch {
    return "http://localhost:3000";
  }
}

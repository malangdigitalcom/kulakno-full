import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { buatClientAdmin } from "@/lib/supabase/admin";

export async function buatHashKunciRequest(jenis = "umum") {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for") || "";
  const ip = forwarded.split(",")[0]?.trim() || h.get("x-real-ip") || "lokal";
  const salt = process.env.RATE_LIMIT_SALT || "kulakno-default-salt";

  return createHash("sha256").update(`${jenis}:${ip}:${salt}`).digest("hex");
}

export async function cekDanCatatRateLimit({ kunci, jenis, maks, jendelaDetik }) {
  try {
    const supabaseAdmin = buatClientAdmin();
    const batasWaktu = new Date(Date.now() - jendelaDetik * 1000).toISOString();

    const { count, error } = await supabaseAdmin
      .from("batas_kirim")
      .select("id", { count: "exact", head: true })
      .eq("kunci", kunci)
      .eq("jenis", jenis)
      .gte("dibuat", batasWaktu);

    if (error) {
      return { diizinkan: true };
    }

    if ((count ?? 0) >= maks) {
      return { diizinkan: false };
    }

    await supabaseAdmin.from("batas_kirim").insert({
      kunci,
      jenis,
    });

    return { diizinkan: true };
  } catch {
    return { diizinkan: true };
  }
}

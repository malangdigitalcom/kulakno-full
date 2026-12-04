import { NextResponse } from "next/server";
import { buatHashKunciRequest, cekDanCatatRateLimit } from "@/lib/rate-limit";
import { buatClientAdmin } from "@/lib/supabase/admin";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const produkId = Number(body?.produkId);

    if (!Number.isSafeInteger(produkId) || produkId <= 0) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const kunci = await buatHashKunciRequest(`klik-wa:${produkId}`);
    const batas = await cekDanCatatRateLimit({
      kunci,
      jenis: "klik_wa",
      maks: 20,
      jendelaDetik: 60,
    });
    if (!batas.diizinkan) {
      return NextResponse.json({ ok: false }, { status: 429 });
    }

    const supabaseAdmin = buatClientAdmin();
    const { data: prod } = await supabaseAdmin
      .from("produk")
      .select("id")
      .eq("id", produkId)
      .in("status_tayang", ["aktif", "kuota_tercapai"])
      .maybeSingle();

    if (!prod) {
      return NextResponse.json({ ok: false }, { status: 404 });
    }

    await supabaseAdmin.from("klik_wa").insert({ produk_id: produkId });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

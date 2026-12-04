import { NextResponse } from "next/server";
import { KOLOM_PRODUK_PUBLIK } from "@/lib/produk";
import { buatClientPublik } from "@/lib/supabase/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const idsParam = String(searchParams.get("ids") ?? "").trim();

  if (!idsParam) {
    return NextResponse.json({ produk: [] });
  }

  const daftarId = Array.from(
    new Set(
      idsParam
        .split(",")
        .map((part) => Number.parseInt(part.trim(), 10))
        .filter((id) => Number.isSafeInteger(id) && id > 0)
    )
  ).slice(0, 50);

  if (daftarId.length === 0) {
    return NextResponse.json({ produk: [] });
  }

  try {
    const supabase = buatClientPublik();
    const { data, error } = await supabase
      .from("produk")
      .select(KOLOM_PRODUK_PUBLIK)
      .in("id", daftarId)
      .in("status_tayang", ["aktif", "kuota_tercapai"]);

    if (error) {
      return NextResponse.json({ produk: [], error: "Gagal memuat data produk." }, { status: 500 });
    }

    const peta = new Map((data ?? []).map((p) => [p.id, p]));
    const terurut = daftarId.map((id) => peta.get(id)).filter(Boolean);

    return NextResponse.json({ produk: terurut });
  } catch {
    return NextResponse.json({ produk: [], error: "Gagal terhubung ke database." }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { buatCsv } from "@/lib/csv";
import { hitungKuota } from "@/lib/kuota";
import { requireActionRole } from "@/lib/supabase/server";

export async function GET(request, { params }) {
  const auth = await requireActionRole("admin");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { jenis } = await params;
  if (jenis !== "produk" && jenis !== "po") {
    return NextResponse.json({ error: "Jenis ekspor tidak ditemukan." }, { status: 404 });
  }

  const { supabase } = auth;
  const tanggal = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const namaFile = `kulakno-${jenis}-${tanggal}.csv`;

  if (jenis === "produk") {
    const { data, error } = await supabase
      .from("produk")
      .select(
        "nama, kategori, satuan, harga, harga_grosir, target_kuota, kuota_terkumpul, dp_persen, status_tayang"
      )
      .order("urutan", { ascending: true })
      .order("id", { ascending: true });

    if (error) {
      return NextResponse.json({ error: "Gagal mengambil data produk." }, { status: 500 });
    }

    const headers = [
      "Nama Barang",
      "Kategori",
      "Satuan",
      "Harga Normal",
      "Harga Grosir",
      "Target Kuota",
      "Terkumpul",
      "Progres (%)",
      "Sisa Slot",
      "DP (%)",
      "Status Tayang",
    ];

    const rows = (data ?? []).map((p) => {
      const k = hitungKuota(p);
      return [
        p.nama,
        p.kategori ?? "",
        p.satuan ?? "unit",
        p.harga ?? 0,
        p.harga_grosir ?? 0,
        k.target,
        k.terkumpul,
        k.persen,
        k.sisaSlot,
        p.dp_persen ?? 30,
        p.status_tayang ?? "",
      ];
    });

    const csv = buatCsv(headers, rows);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${namaFile}"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const { data: daftarPo, error: errPo } = await supabase
    .from("po_pesanan")
    .select(
      "kode_po, jumlah_slot, harga_satuan, total_tagihan, nominal_dp, sisa_cod, status_pembayaran, status_po, cod_dilunasi_at, created_at, produk (nama)"
    )
    .order("created_at", { ascending: false });

  if (errPo) {
    return NextResponse.json({ error: "Gagal mengambil data PO." }, { status: 500 });
  }

  const headers = [
    "Kode PO",
    "Nama Produk",
    "Jumlah Slot",
    "Harga Satuan",
    "Total Tagihan",
    "Nominal DP",
    "Sisa COD",
    "Status Pembayaran",
    "Status PO",
    "COD Dilunasi Pada",
    "Tanggal Dibuat",
  ];

  const rows = (daftarPo ?? []).map((po) => [
    po.kode_po,
    po.produk?.nama ?? "",
    po.jumlah_slot,
    po.harga_satuan,
    po.total_tagihan,
    po.nominal_dp,
    po.sisa_cod,
    po.status_pembayaran,
    po.status_po,
    po.cod_dilunasi_at ?? "",
    po.created_at ?? "",
  ]);

  const csv = buatCsv(headers, rows);
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${namaFile}"`,
      "Cache-Control": "no-store",
    },
  });
}

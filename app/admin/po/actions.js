"use server";

import { revalidatePath } from "next/cache";
import { catatLog } from "@/lib/log";
import { transisiPoValid } from "@/lib/po";
import { requireActionRole } from "@/lib/supabase/server";

export async function ubahStatusPo(poId, statusTujuan) {
  const auth = await requireActionRole("admin");
  if (!auth.ok) return { ok: false, error: auth.error };

  const idPo = Number(poId);
  const statusBaru = String(statusTujuan ?? "").trim();
  if (!Number.isSafeInteger(idPo) || idPo <= 0) {
    return { ok: false, error: "ID PO tidak valid." };
  }

  const { supabase, user } = auth;
  const { data: po, error: errCari } = await supabase
    .from("po_pesanan")
    .select(
      "id, kode_po, produk_id, status_po, status_pembayaran, produk (id, nama, target_kuota, kuota_terkumpul)"
    )
    .eq("id", idPo)
    .maybeSingle();

  if (errCari || !po) {
    return { ok: false, error: "Pesanan PO tidak ditemukan." };
  }

  if (!transisiPoValid(po.status_po, statusBaru)) {
    return {
      ok: false,
      error: `Transisi status PO dari "${po.status_po}" ke "${statusBaru}" tidak diizinkan.`,
    };
  }

  if (
    statusBaru === "kuota_100" &&
    Number(po.produk?.kuota_terkumpul ?? 0) < Number(po.produk?.target_kuota ?? 1)
  ) {
    return {
      ok: false,
      error: "Kuota barang belum mencapai 100%, belum dapat dipindah ke status kuota_100.",
    };
  }

  if (statusBaru === "selesai" && po.status_pembayaran !== "lunas_cod") {
    return {
      ok: false,
      error:
        "Status selesai hanya dapat ditetapkan setelah pelunasan COD diproses lewat tombol Tandai COD lunas.",
    };
  }

  const { error: errUpdate } = await supabase
    .from("po_pesanan")
    .update({ status_po: statusBaru })
    .eq("id", idPo);

  if (errUpdate) {
    return { ok: false, error: "Gagal memperbarui status PO." };
  }

  await catatLog({
    aktorUserId: user.id,
    aktorRole: "admin",
    aksi: `ubah_status_po_${statusBaru}`,
    targetTabel: "po_pesanan",
    targetId: po.kode_po,
    catatan: `PO ${po.kode_po} (${po.produk?.nama || ""}): ${po.status_po} -> ${statusBaru}`,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/po");
  revalidatePath("/admin/log");
  revalidatePath("/umkm");

  return {
    ok: true,
    message: `Status PO ${po.kode_po} diubah menjadi ${statusBaru}.`,
  };
}

export async function tandaiCodLunas(poId) {
  const auth = await requireActionRole("admin");
  if (!auth.ok) return { ok: false, error: auth.error };

  const idPo = Number(poId);
  if (!Number.isSafeInteger(idPo) || idPo <= 0) {
    return { ok: false, error: "ID PO tidak valid." };
  }

  const { supabase, user } = auth;
  const { data: po, error: errCari } = await supabase
    .from("po_pesanan")
    .select("id, kode_po, status_po, status_pembayaran, sisa_cod, produk (target_kuota, kuota_terkumpul)")
    .eq("id", idPo)
    .maybeSingle();

  if (errCari || !po) {
    return { ok: false, error: "Pesanan PO tidak ditemukan." };
  }

  if (Number(po.produk?.kuota_terkumpul ?? 0) < Number(po.produk?.target_kuota ?? 1)) {
    return { ok: false, error: "Pelunasan COD ditolak karena kuota barang belum 100%." };
  }

  if (po.status_po !== "siap_serah_terima") {
    return {
      ok: false,
      error: "Pelunasan COD hanya dapat dilakukan ketika status PO siap_serah_terima.",
    };
  }

  if (po.status_pembayaran !== "dp_lunas_simulasi") {
    return {
      ok: false,
      error: "PO ini tidak berada pada status pembayaran menunggu pelunasan COD.",
    };
  }

  const { error: errRpc } = await supabase.rpc("lunasi_cod", { p_po_id: idPo });
  if (errRpc) {
    return {
      ok: false,
      error: errRpc.message || "Gagal memproses pelunasan COD.",
    };
  }

  await catatLog({
    aktorUserId: user.id,
    aktorRole: "admin",
    aksi: "pelunasan_cod",
    targetTabel: "po_pesanan",
    targetId: po.kode_po,
    catatan: `Pelunasan COD PO ${po.kode_po} (sisa COD Rp ${po.sisa_cod}) -> selesai`,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/po");
  revalidatePath("/admin/log");
  revalidatePath("/umkm");

  return {
    ok: true,
    message: `Pelunasan COD untuk PO ${po.kode_po} berhasil dicatat.`,
  };
}

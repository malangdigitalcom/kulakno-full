"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { tandaiCodLunas, ubahStatusPo } from "@/app/admin/po/actions";
import { formatRupiah } from "@/lib/format";
import { daftarTujuanBerikutnya, LABEL_STATUS_PO } from "@/lib/po";

export default function KelolaPoClient({ daftarPo }) {
  const router = useRouter();
  const [konfirmasiStatus, setKonfirmasiStatus] = useState(null);
  const [konfirmasiCodId, setKonfirmasiCodId] = useState(null);
  const [pesan, setPesan] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function jalankan(fn) {
    setPesan("");
    setError("");
    startTransition(async () => {
      const res = await fn();
      setKonfirmasiStatus(null);
      setKonfirmasiCodId(null);
      if (res?.ok) {
        setPesan(res.message || "Berhasil diperbarui.");
        router.refresh();
      } else {
        setError(res?.error || "Gagal memproses aksi PO.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {(pesan || error) && (
        <p
          role="status"
          className={`rounded-lg border px-4 py-3 text-sm font-medium ${
            error
              ? "border-bahaya bg-permukaan text-bahaya"
              : "border-utama bg-permukaan text-utama"
          }`}
        >
          {error || pesan}
        </p>
      )}

      {daftarPo.length === 0 ? (
        <p className="rounded-xl border border-garis bg-permukaan p-5 text-sm text-teks-lembut">
          Tidak ada pesanan PO yang cocok dengan filter.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-garis">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead className="bg-permukaan text-teks-lembut">
              <tr>
                <th className="px-4 py-3 font-semibold">Kode PO</th>
                <th className="px-4 py-3 font-semibold">Barang &amp; Kuota</th>
                <th className="px-4 py-3 font-semibold">Pembeli UMKM</th>
                <th className="px-4 py-3 font-semibold">Slot</th>
                <th className="px-4 py-3 font-semibold">Total / DP / Sisa COD</th>
                <th className="px-4 py-3 font-semibold">Pembayaran</th>
                <th className="px-4 py-3 font-semibold">Status PO &amp; Aksi</th>
              </tr>
            </thead>
            <tbody>
              {daftarPo.map((po) => {
                const target = Number(po.produk?.target_kuota ?? 0);
                const terkumpul = Number(po.produk?.kuota_terkumpul ?? 0);
                const kuota100 = target > 0 && terkumpul >= target;
                const tujuanList = daftarTujuanBerikutnya(po.status_po).filter((st) => {
                  if (st === "selesai") return false;
                  if (st === "kuota_100" && !kuota100) return false;
                  return true;
                });

                const sedangKonf =
                  konfirmasiStatus?.poId === po.id ? konfirmasiStatus.status : null;
                const bolehCod =
                  po.status_po === "siap_serah_terima" &&
                  po.status_pembayaran === "dp_lunas_simulasi";

                return (
                  <tr key={po.id} className="border-t border-garis align-top text-xs">
                    <td className="px-4 py-3 font-bold text-teks">{po.kode_po}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-teks">{po.produk?.nama ?? "-"}</p>
                      <p className="text-teks-lembut">
                        Kuota: {terkumpul}/{target} {po.produk?.satuan ?? "slot"}{" "}
                        {kuota100 ? "(100%)" : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-teks">{po.namaUmkm || "-"}</p>
                      {po.waUmkm && <p className="text-teks-lembut">WA: {po.waUmkm}</p>}
                    </td>
                    <td className="px-4 py-3">
                      {po.jumlah_slot} {po.produk?.satuan ?? "slot"}
                    </td>
                    <td className="px-4 py-3">
                      <p>Total: {formatRupiah(po.total_tagihan)}</p>
                      <p className="text-utama">DP: {formatRupiah(po.nominal_dp)}</p>
                      <p className="text-harga">COD: {formatRupiah(po.sisa_cod)}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {po.status_pembayaran === "lunas_cod" ? (
                        <span className="rounded-full bg-utama/15 px-2 py-0.5 text-utama">
                          Lunas COD
                        </span>
                      ) : (
                        <span>{po.status_pembayaran}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-2">
                        <span className="inline-flex w-fit rounded-full border border-garis bg-permukaan px-2.5 py-0.5 font-semibold text-teks">
                          {LABEL_STATUS_PO[po.status_po] || po.status_po}
                        </span>

                        {tujuanList.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {tujuanList.map((st) => (
                              <button
                                key={st}
                                type="button"
                                disabled={pending}
                                onClick={() => setKonfirmasiStatus({ poId: po.id, status: st })}
                                className={`rounded border px-2 py-1 font-semibold ${
                                  sedangKonf === st
                                    ? "border-utama bg-utama/10 text-utama"
                                    : st === "dibatalkan"
                                    ? "border-bahaya text-bahaya"
                                    : "border-garis hover:border-utama"
                                }`}
                              >
                                &rarr; {st}
                              </button>
                            ))}
                          </div>
                        )}

                        {sedangKonf && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              disabled={pending}
                              onClick={() =>
                                jalankan(() => ubahStatusPo(po.id, sedangKonf))
                              }
                              className="rounded bg-utama px-2.5 py-1 font-semibold text-white"
                            >
                              Konfirmasi {sedangKonf}
                            </button>
                            <button
                              type="button"
                              disabled={pending}
                              onClick={() => setKonfirmasiStatus(null)}
                              className="rounded border border-garis px-2 py-1"
                            >
                              Batal
                            </button>
                          </div>
                        )}

                        {bolehCod && (
                          konfirmasiCodId === po.id ? (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                disabled={pending}
                                onClick={() => jalankan(() => tandaiCodLunas(po.id))}
                                className="rounded bg-utama px-2.5 py-1 font-semibold text-white"
                              >
                                Ya, Tandai COD Lunas
                              </button>
                              <button
                                type="button"
                                disabled={pending}
                                onClick={() => setKonfirmasiCodId(null)}
                                className="rounded border border-garis px-2 py-1"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={pending}
                              onClick={() => setKonfirmasiCodId(po.id)}
                              className="w-fit rounded bg-utama px-3 py-1.5 font-semibold text-white hover:bg-utama-gelap"
                            >
                              Tandai COD lunas
                            </button>
                          )
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

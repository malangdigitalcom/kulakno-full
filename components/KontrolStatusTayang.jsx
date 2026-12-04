"use client";

import { useState, useTransition } from "react";
import { ubahStatusTayang } from "@/app/admin/actions";

export default function KontrolStatusTayang({ produk }) {
  const [konfirmasiStatus, setKonfirmasiStatus] = useState(null);
  const [pesanError, setPesanError] = useState(null);
  const [sedangProses, startTransition] = useTransition();

  const sedangTayang =
    produk.status_tayang === "aktif" || produk.status_tayang === "kuota_tercapai";
  const labelAksi =
    produk.status_tayang === "menunggu_izin"
      ? "Setujui tayang"
      : sedangTayang
        ? "Nonaktifkan"
        : "Aktifkan";
  const targetStatus = sedangTayang ? "nonaktif" : "aktif";

  function jalankanUbah() {
    setPesanError(null);
    startTransition(async () => {
      const res = await ubahStatusTayang(produk.id, targetStatus);
      if (!res?.ok) {
        setPesanError(res?.error || "Gagal mengubah status tayang.");
      }
      setKonfirmasiStatus(null);
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      {!konfirmasiStatus ? (
        <button
          type="button"
          onClick={() => {
            setPesanError(null);
            setKonfirmasiStatus(targetStatus);
          }}
          className={`inline-flex items-center justify-center rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            sedangTayang
              ? "border-garis bg-latar text-bahaya hover:border-bahaya"
              : "border-utama bg-utama text-white hover:bg-utama-gelap"
          }`}
        >
          {labelAksi}
        </button>
      ) : (
        <div className="flex flex-wrap items-center justify-end gap-1.5 rounded-lg border border-garis bg-permukaan px-2.5 py-1.5 text-xs">
          <span>{labelAksi}?</span>
          <button
            type="button"
            disabled={sedangProses}
            onClick={jalankanUbah}
            className="rounded bg-utama px-2 py-1 font-semibold text-white disabled:opacity-60"
          >
            {sedangProses ? "Memproses..." : "Ya"}
          </button>
          <button
            type="button"
            disabled={sedangProses}
            onClick={() => setKonfirmasiStatus(null)}
            className="rounded border border-garis bg-latar px-2 py-1 font-semibold text-teks"
          >
            Batal
          </button>
        </div>
      )}
      {pesanError && (
        <p role="alert" className="max-w-xs text-right text-xs text-bahaya">
          {pesanError}
        </p>
      )}
    </div>
  );
}

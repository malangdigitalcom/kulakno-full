"use client";

import { useState, useTransition } from "react";
import { hapusProduk } from "@/app/supplier/actions";

export default function TombolHapus({ produk }) {
  const [konfirmasi, setKonfirmasi] = useState(false);
  const [pesanError, setPesanError] = useState(null);
  const [sedangHapus, startTransition] = useTransition();

  function jalankanHapus() {
    setPesanError(null);
    startTransition(async () => {
      const hasil = await hapusProduk(produk.id);
      if (!hasil?.ok) {
        setPesanError(hasil?.error || "Gagal menghapus barang.");
        setKonfirmasi(false);
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      {!konfirmasi ? (
        <button
          type="button"
          onClick={() => {
            setPesanError(null);
            setKonfirmasi(true);
          }}
          className="inline-flex items-center justify-center rounded-lg border border-garis bg-latar px-3 py-1.5 text-xs font-semibold text-bahaya hover:border-bahaya"
        >
          Hapus
        </button>
      ) : (
        <div className="flex flex-wrap items-center justify-end gap-1.5 rounded-lg border border-bahaya bg-permukaan px-2.5 py-1.5 text-xs">
          <span className="text-teks">Yakin hapus {produk.nama}?</span>
          <button
            type="button"
            disabled={sedangHapus}
            onClick={jalankanHapus}
            className="rounded bg-bahaya px-2 py-1 font-semibold text-white disabled:opacity-60"
          >
            {sedangHapus ? "Menghapus..." : "Ya, hapus"}
          </button>
          <button
            type="button"
            disabled={sedangHapus}
            onClick={() => setKonfirmasi(false)}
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

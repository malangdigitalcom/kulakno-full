"use client";

import { useState, useTransition } from "react";
import { hapusUlasan, sembunyikanUlasan, tampilkanUlasan } from "@/app/admin/ulasan/actions";

export default function TombolModerasiUlasan({ ulasan }) {
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false);
  const [error, setError] = useState(null);
  const [pending, startTransition] = useTransition();

  function jalankan(fn) {
    setError(null);
    startTransition(async () => {
      const res = await fn(ulasan.id);
      if (!res?.ok) {
        setError(res?.error || "Gagal memproses moderasi.");
      }
      setKonfirmasiHapus(false);
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() => jalankan(ulasan.tampil ? sembunyikanUlasan : tampilkanUlasan)}
          className="rounded-lg border border-garis bg-latar px-2.5 py-1.5 text-xs font-semibold text-teks hover:border-utama hover:text-utama disabled:opacity-60"
        >
          {ulasan.tampil ? "Sembunyikan" : "Tampilkan"}
        </button>

        {!konfirmasiHapus ? (
          <button
            type="button"
            disabled={pending}
            onClick={() => setKonfirmasiHapus(true)}
            className="rounded-lg border border-garis bg-latar px-2.5 py-1.5 text-xs font-semibold text-bahaya hover:border-bahaya"
          >
            Hapus
          </button>
        ) : (
          <div className="flex items-center gap-1 rounded-lg border border-bahaya bg-permukaan px-2 py-1 text-xs">
            <button
              type="button"
              disabled={pending}
              onClick={() => jalankan(hapusUlasan)}
              className="rounded bg-bahaya px-2 py-0.5 font-semibold text-white"
            >
              Ya, hapus
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => setKonfirmasiHapus(false)}
              className="rounded border border-garis bg-latar px-2 py-0.5 font-semibold"
            >
              Batal
            </button>
          </div>
        )}
      </div>
      {error && (
        <p role="alert" className="text-xs text-bahaya">
          {error}
        </p>
      )}
    </div>
  );
}

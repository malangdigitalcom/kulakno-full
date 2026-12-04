"use client";

import { useState } from "react";
import { useBandingkan } from "@/lib/useBandingkan";

export default function TombolBandingkan({ produkId, namaProduk = "barang ini" }) {
  const { cekBandingkan, toggleBandingkan } = useBandingkan();
  const [info, setInfo] = useState("");
  const aktif = cekBandingkan(produkId);

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          const res = toggleBandingkan(produkId);
          if (res.diganti) {
            setInfo("Pilihan lama diganti");
            setTimeout(() => setInfo(""), 2200);
          } else {
            setInfo("");
          }
        }}
        aria-pressed={aktif}
        aria-label={aktif ? `Hapus ${namaProduk} dari perbandingan` : `Bandingkan ${namaProduk}`}
        className={`inline-flex items-center justify-center rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
          aktif
            ? "border-utama bg-utama text-white"
            : "border-garis bg-latar text-teks-lembut hover:border-utama hover:text-utama"
        }`}
      >
        {aktif ? "Dibandingkan" : "Bandingkan"}
      </button>
      {info && (
        <span role="status" className="text-[11px] font-semibold text-harga">
          {info}
        </span>
      )}
    </div>
  );
}

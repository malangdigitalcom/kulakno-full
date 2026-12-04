"use client";

import { useState } from "react";

export default function GaleriFoto({ fotos = [], namaProduk = "Produk Kulakno" }) {
  const daftarUrl = [];
  const sudahAda = new Set();

  for (const item of fotos) {
    const url = typeof item === "string" ? item.trim() : String(item?.url ?? "").trim();
    if (url && !sudahAda.has(url)) {
      sudahAda.add(url);
      daftarUrl.push(url);
    }
  }

  if (daftarUrl.length === 0) {
    daftarUrl.push("/produk/kopi.svg");
  }

  const [indeksAktif, setIndeksAktif] = useState(0);
  const indeksAman = indeksAktif < daftarUrl.length ? indeksAktif : 0;
  const fotoUtama = daftarUrl[indeksAman];

  return (
    <div className="flex flex-col gap-3">
      <img
        src={fotoUtama}
        alt={`Foto ${namaProduk}`}
        className="aspect-square w-full rounded-2xl border border-garis bg-permukaan object-cover"
      />
      {daftarUrl.length > 1 && (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-5" role="group" aria-label="Galeri foto produk">
          {daftarUrl.map((url, idx) => {
            const aktif = idx === indeksAman;
            return (
              <button
                key={`${url}-${idx}`}
                type="button"
                onClick={() => setIndeksAktif(idx)}
                aria-label={`Lihat foto ${idx + 1} untuk ${namaProduk}`}
                aria-pressed={aktif}
                className={`overflow-hidden rounded-lg border bg-permukaan transition-colors ${
                  aktif ? "border-utama ring-2 ring-utama" : "border-garis hover:border-utama"
                }`}
              >
                <img
                  src={url}
                  alt={`Thumbnail ${idx + 1} ${namaProduk}`}
                  className="aspect-square w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

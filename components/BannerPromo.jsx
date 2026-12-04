"use client";

import Link from "next/link";
import { useState } from "react";

function tautanAman(tautan) {
  const t = String(tautan ?? "").trim();
  if (!t) return null;
  if (t.startsWith("https://") || (t.startsWith("/") && !t.startsWith("//"))) {
    return t;
  }
  return null;
}

export default function BannerPromo({ daftarBanner = [] }) {
  const [indeks, setIndeks] = useState(0);

  if (!Array.isArray(daftarBanner) || daftarBanner.length === 0) {
    return null;
  }

  const indeksAktif = indeks % daftarBanner.length;
  const banner = daftarBanner[indeksAktif];
  const tautan = tautanAman(banner.tautan);

  const isiKartu = (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col gap-1.5">
        <span className="inline-flex w-fit rounded-full bg-utama/15 px-2.5 py-0.5 text-xs font-semibold text-utama">
          Info &amp; Promo Kulakno
        </span>
        <h2 className="text-xl font-extrabold text-teks sm:text-2xl">{banner.judul}</h2>
        {banner.teks && <p className="max-w-prose text-sm text-teks-lembut">{banner.teks}</p>}
        {tautan && (
          <span className="mt-1 inline-flex w-fit text-sm font-semibold text-utama underline">
            Lihat selengkapnya &rarr;
          </span>
        )}
      </div>
      {banner.gambar_url && (
        <img
          src={banner.gambar_url}
          alt={banner.judul}
          className="h-40 w-full shrink-0 rounded-xl border border-garis object-cover md:w-72"
        />
      )}
    </div>
  );

  return (
    <section aria-label="Banner promo" className="pt-6">
      <div className="overflow-hidden rounded-2xl border border-garis bg-permukaan p-5 shadow-sm">
        {tautan ? (
          tautan.startsWith("/") ? (
            <Link href={tautan} className="block">
              {isiKartu}
            </Link>
          ) : (
            <a href={tautan} target="_blank" rel="noopener noreferrer" className="block">
              {isiKartu}
            </a>
          )
        ) : (
          isiKartu
        )}

        {daftarBanner.length > 1 && (
          <div className="mt-4 flex items-center justify-between border-t border-garis pt-3 text-xs">
            <div className="flex items-center gap-1.5">
              {daftarBanner.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  aria-label={`Banner ${i + 1}`}
                  onClick={() => setIndeks(i)}
                  className={`h-2.5 rounded-full transition-all ${
                    i === indeksAktif ? "w-6 bg-utama" : "w-2.5 bg-garis hover:bg-teks-lembut"
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setIndeks((prev) => (prev - 1 + daftarBanner.length) % daftarBanner.length)
                }
                className="rounded-lg border border-garis px-2.5 py-1 font-semibold hover:border-utama"
              >
                Sebelumnya
              </button>
              <button
                type="button"
                onClick={() => setIndeks((prev) => (prev + 1) % daftarBanner.length)}
                className="rounded-lg border border-garis px-2.5 py-1 font-semibold hover:border-utama"
              >
                Berikutnya
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

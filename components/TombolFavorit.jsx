"use client";

import { useFavorit } from "@/lib/useFavorit";

export default function TombolFavorit({ produkId, namaProduk = "barang ini" }) {
  const { cekFavorit, toggleFavorit } = useFavorit();
  const aktif = cekFavorit(produkId);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorit(produkId);
      }}
      aria-pressed={aktif}
      aria-label={aktif ? `Hapus ${namaProduk} dari favorit` : `Simpan ${namaProduk} ke favorit`}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
        aktif
          ? "border-bahaya bg-permukaan text-bahaya"
          : "border-garis bg-latar text-teks-lembut hover:border-bahaya hover:text-bahaya"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="h-4 w-4"
        fill={aktif ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 21s-6.716-4.438-9.193-8.117C.695 9.744 2.137 5.5 6.01 5.5c2.163 0 3.74 1.158 4.49 2.26.75-1.102 2.327-2.26 4.49-2.26 3.873 0 5.315 4.244 3.203 7.383C18.716 16.562 12 21 12 21z"
        />
      </svg>
      <span>{aktif ? "Favorit" : "Suka"}</span>
    </button>
  );
}

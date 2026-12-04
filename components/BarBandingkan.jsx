"use client";

import Link from "next/link";
import { useBandingkan } from "@/lib/useBandingkan";

export default function BarBandingkan() {
  const { bandingkanIds, resetBandingkan } = useBandingkan();

  if (bandingkanIds.length === 0) return null;

  const siap = bandingkanIds.length === 2;
  const href = siap
    ? `/bandingkan?a=${bandingkanIds[0]}&b=${bandingkanIds[1]}`
    : "/bandingkan";

  return (
    <div className="fixed right-4 bottom-4 z-40 flex items-center gap-3 rounded-2xl border border-utama bg-latar px-4 py-3 shadow-lg">
      <span className="text-xs font-semibold text-teks">
        {siap ? "2 barang siap dibandingkan" : "Pilih 1 barang lagi"}
      </span>
      {siap && (
        <Link
          href={href}
          className="rounded-lg bg-utama px-3 py-1.5 text-xs font-semibold text-white hover:bg-utama-gelap"
        >
          Bandingkan (2)
        </Link>
      )}
      <button
        type="button"
        onClick={resetBandingkan}
        className="text-xs font-semibold text-teks-lembut hover:text-bahaya"
      >
        Reset
      </button>
    </div>
  );
}

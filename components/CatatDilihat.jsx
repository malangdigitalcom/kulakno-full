"use client";

import { useEffect } from "react";

const KUNCI_DILIHAT = "kulakno-terakhir-dilihat";
const EVENT_DILIHAT = "kulakno-terakhir-dilihat-ubah";
const MAKS_RIWAYAT = 8;

export default function CatatDilihat({ produkId }) {
  useEffect(() => {
    const id = Number(produkId);
    if (!Number.isSafeInteger(id) || id <= 0) return;

    try {
      const mentah = window.localStorage.getItem(KUNCI_DILIHAT) ?? "[]";
      const parsed = JSON.parse(mentah);
      const daftarLama = Array.isArray(parsed)
        ? parsed.map((x) => Number(x)).filter((x) => Number.isSafeInteger(x) && x > 0)
        : [];
      const baru = [id, ...daftarLama.filter((x) => x !== id)].slice(0, MAKS_RIWAYAT);
      window.localStorage.setItem(KUNCI_DILIHAT, JSON.stringify(baru));
      window.dispatchEvent(new Event(EVENT_DILIHAT));
    } catch {
      // Abaikan bila localStorage diblokir browser.
    }
  }, [produkId]);

  return null;
}

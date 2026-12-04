"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const KUNCI_BANDINGKAN = "kulakno-bandingkan";
const EVENT_BANDINGKAN = "kulakno-bandingkan-ubah";

function parseBandingkan(raw) {
  try {
    const parsed = JSON.parse(raw || "[]");
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(
        parsed
          .map((id) => Number(id))
          .filter((id) => Number.isSafeInteger(id) && id > 0)
      )
    ).slice(0, 2);
  } catch {
    return [];
  }
}

function bacaBandingkan() {
  if (typeof window === "undefined") return "[]";
  try {
    return window.localStorage.getItem(KUNCI_BANDINGKAN) ?? "[]";
  } catch {
    return "[]";
  }
}

function tulisBandingkan(ids) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KUNCI_BANDINGKAN, JSON.stringify(ids));
    window.dispatchEvent(new Event(EVENT_BANDINGKAN));
  } catch {
    // Abaikan bila storage diblokir.
  }
}

function subscribeBandingkan(callback) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e) => {
    if (!e || e.key === null || e.key === KUNCI_BANDINGKAN) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENT_BANDINGKAN, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT_BANDINGKAN, callback);
  };
}

export function useBandingkan() {
  const raw = useSyncExternalStore(subscribeBandingkan, bacaBandingkan, () => "[]");
  const bandingkanIds = useMemo(() => parseBandingkan(raw), [raw]);

  const toggleBandingkan = useCallback((produkId) => {
    const id = Number(produkId);
    if (!Number.isSafeInteger(id) || id <= 0) return { diganti: false };

    const saatIni = parseBandingkan(bacaBandingkan());
    if (saatIni.includes(id)) {
      tulisBandingkan(saatIni.filter((x) => x !== id));
      return { diganti: false, dihapus: true };
    }

    if (saatIni.length >= 2) {
      const baru = [saatIni[1], id];
      tulisBandingkan(baru);
      return { diganti: true, dihapus: false };
    }

    tulisBandingkan([...saatIni, id]);
    return { diganti: false, dihapus: false };
  }, []);

  const resetBandingkan = useCallback(() => {
    tulisBandingkan([]);
  }, []);

  const cekBandingkan = useCallback(
    (produkId) => bandingkanIds.includes(Number(produkId)),
    [bandingkanIds]
  );

  return {
    bandingkanIds,
    toggleBandingkan,
    resetBandingkan,
    cekBandingkan,
  };
}

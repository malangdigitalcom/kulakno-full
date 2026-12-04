"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const KUNCI_FAVORIT = "kulakno-favorit";
const EVENT_FAVORIT = "kulakno-favorit-ubah";

function parseFavorit(raw) {
  try {
    const parsed = JSON.parse(raw || "[]");
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(
        parsed
          .map((id) => Number(id))
          .filter((id) => Number.isSafeInteger(id) && id > 0)
      )
    );
  } catch {
    return [];
  }
}

function bacaFavorit() {
  if (typeof window === "undefined") return "[]";
  try {
    return window.localStorage.getItem(KUNCI_FAVORIT) ?? "[]";
  } catch {
    return "[]";
  }
}

function tulisFavorit(ids) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KUNCI_FAVORIT, JSON.stringify(ids));
    window.dispatchEvent(new Event(EVENT_FAVORIT));
  } catch {
    // Abaikan bila localStorage diblokir browser.
  }
}

function subscribeFavorit(callback) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e) => {
    if (!e || e.key === null || e.key === KUNCI_FAVORIT) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENT_FAVORIT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT_FAVORIT, callback);
  };
}

export function useFavorit() {
  const raw = useSyncExternalStore(subscribeFavorit, bacaFavorit, () => "[]");
  const favoritIds = useMemo(() => parseFavorit(raw), [raw]);

  const toggleFavorit = useCallback((produkId) => {
    const id = Number(produkId);
    if (!Number.isSafeInteger(id) || id <= 0) return;

    const saatIni = parseFavorit(bacaFavorit());
    const ada = saatIni.includes(id);
    const baru = ada ? saatIni.filter((x) => x !== id) : [id, ...saatIni];
    tulisFavorit(baru);
  }, []);

  const cekFavorit = useCallback(
    (produkId) => favoritIds.includes(Number(produkId)),
    [favoritIds]
  );

  return {
    favoritIds,
    toggleFavorit,
    cekFavorit,
  };
}

"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";

const KUNCI_STORAGE = "kulakno-keranjang";
const EVENT_UBAH = "kulakno-keranjang-ubah";

const KeranjangContext = createContext({
  items: [],
  totalQty: 0,
  tambahItem: () => {},
  ubahQtyItem: () => {},
  hapusItem: () => {},
  kosongkanKeranjang: () => {},
});

function parseKeranjang(raw) {
  try {
    const parsed = JSON.parse(raw || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => ({
        produkId: Number(item?.produkId),
        qty: Math.max(1, Math.floor(Number(item?.qty) || 1)),
        varianId: item?.varianId ? Number(item.varianId) : null,
        varianLabel: item?.varianLabel ? String(item.varianLabel).slice(0, 80) : "",
      }))
      .filter((item) => Number.isSafeInteger(item.produkId) && item.produkId > 0);
  } catch {
    return [];
  }
}

function bacaStorage() {
  if (typeof window === "undefined") return "[]";
  try {
    return window.localStorage.getItem(KUNCI_STORAGE) ?? "[]";
  } catch {
    return "[]";
  }
}

function tulisStorage(items) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KUNCI_STORAGE, JSON.stringify(items));
    window.dispatchEvent(new Event(EVENT_UBAH));
  } catch {
    // Abaikan bila localStorage diblokir browser.
  }
}

function subscribeStorage(callback) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e) => {
    if (!e || e.key === null || e.key === KUNCI_STORAGE) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENT_UBAH, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT_UBAH, callback);
  };
}

export function KeranjangProvider({ children }) {
  const rawJson = useSyncExternalStore(subscribeStorage, bacaStorage, () => "[]");
  const items = useMemo(() => parseKeranjang(rawJson), [rawJson]);

  const tambahItem = useCallback((itemBaru) => {
    const produkId = Number(itemBaru?.produkId);
    if (!Number.isSafeInteger(produkId) || produkId <= 0) return;

    const qtyTambah = Math.max(1, Math.floor(Number(itemBaru?.qty) || 1));
    const varianId = itemBaru?.varianId ? Number(itemBaru.varianId) : null;
    const varianLabel = itemBaru?.varianLabel ? String(itemBaru.varianLabel).slice(0, 80) : "";

    const saatIni = parseKeranjang(bacaStorage());
    const idx = saatIni.findIndex(
      (x) => x.produkId === produkId && (x.varianId ?? null) === varianId && x.varianLabel === varianLabel
    );

    if (idx >= 0) {
      saatIni[idx] = {
        ...saatIni[idx],
        qty: saatIni[idx].qty + qtyTambah,
      };
    } else {
      saatIni.push({ produkId, qty: qtyTambah, varianId, varianLabel });
    }

    tulisStorage(saatIni);
  }, []);

  const ubahQtyItem = useCallback(({ produkId, varianId = null, varianLabel = "" }, qtyBaru) => {
    const qty = Math.max(1, Math.floor(Number(qtyBaru) || 1));
    const saatIni = parseKeranjang(bacaStorage()).map((item) =>
      item.produkId === Number(produkId) &&
      (item.varianId ?? null) === (varianId ? Number(varianId) : null) &&
      item.varianLabel === varianLabel
        ? { ...item, qty }
        : item
    );
    tulisStorage(saatIni);
  }, []);

  const hapusItem = useCallback(({ produkId, varianId = null, varianLabel = "" }) => {
    const saatIni = parseKeranjang(bacaStorage()).filter(
      (item) =>
        !(
          item.produkId === Number(produkId) &&
          (item.varianId ?? null) === (varianId ? Number(varianId) : null) &&
          item.varianLabel === varianLabel
        )
    );
    tulisStorage(saatIni);
  }, []);

  const kosongkanKeranjang = useCallback(() => {
    tulisStorage([]);
  }, []);

  const totalQty = useMemo(
    () => items.reduce((acc, item) => acc + item.qty, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalQty,
      tambahItem,
      ubahQtyItem,
      hapusItem,
      kosongkanKeranjang,
    }),
    [items, totalQty, tambahItem, ubahQtyItem, hapusItem, kosongkanKeranjang]
  );

  return <KeranjangContext.Provider value={value}>{children}</KeranjangContext.Provider>;
}

export function useKeranjang() {
  return useContext(KeranjangContext);
}

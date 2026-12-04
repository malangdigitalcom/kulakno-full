"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import KartuProduk from "@/components/KartuProduk";

const KUNCI_DILIHAT = "kulakno-terakhir-dilihat";
const EVENT_DILIHAT = "kulakno-terakhir-dilihat-ubah";

function bacaStorage() {
  if (typeof window === "undefined") return "[]";
  try {
    return window.localStorage.getItem(KUNCI_DILIHAT) ?? "[]";
  } catch {
    return "[]";
  }
}

function subscribeStorage(callback) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e) => {
    if (!e || e.key === null || e.key === KUNCI_DILIHAT) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENT_DILIHAT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT_DILIHAT, callback);
  };
}

export default function TerakhirDilihat() {
  const raw = useSyncExternalStore(subscribeStorage, bacaStorage, () => "[]");
  const ids = useMemo(() => {
    try {
      const parsed = JSON.parse(raw || "[]");
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map((x) => Number(x))
        .filter((x) => Number.isSafeInteger(x) && x > 0)
        .slice(0, 8);
    } catch {
      return [];
    }
  }, [raw]);

  const [daftarProduk, setDaftarProduk] = useState([]);
  const idsKey = ids.join(",");

  useEffect(() => {
    if (!idsKey) return;
    let aktif = true;
    const controller = new AbortController();

    fetch(`/api/produk?ids=${encodeURIComponent(idsKey)}`, { signal: controller.signal })
      .then((r) => r.json())
      .then((json) => {
        if (!aktif) return;
        setDaftarProduk(json?.produk ?? []);
      })
      .catch(() => {
        if (!aktif) return;
        setDaftarProduk([]);
      });

    return () => {
      aktif = false;
      controller.abort();
    };
  }, [idsKey]);

  const tampil = daftarProduk.filter((p) => ids.includes(p.id));
  if (ids.length === 0 || tampil.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="judul-terakhir-dilihat" className="mt-12 flex flex-col gap-4 border-t border-garis pt-8">
      <h2 id="judul-terakhir-dilihat" className="text-xl font-bold">
        Terakhir dilihat
      </h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {tampil.map((produk) => (
          <KartuProduk key={produk.id} produk={produk} />
        ))}
      </div>
    </section>
  );
}

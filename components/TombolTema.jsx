"use client";

import { useSyncExternalStore } from "react";

const KUNCI_TEMA = "kulakno-tema";
const EVENT_TEMA = "kulakno-tema-ubah";

function bacaTemaSaatIni() {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function subscribeTema(callback) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e) => {
    if (!e || e.key === null || e.key === KUNCI_TEMA) {
      const nilai = e?.newValue;
      if (nilai === "dark") document.documentElement.classList.add("dark");
      else if (nilai === "light") document.documentElement.classList.remove("dark");
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENT_TEMA, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT_TEMA, callback);
  };
}

export default function TombolTema() {
  const tema = useSyncExternalStore(subscribeTema, bacaTemaSaatIni, () => "light");
  const modeGelap = tema === "dark";

  function toggleTema() {
    const baru = modeGelap ? "light" : "dark";
    if (baru === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    try {
      window.localStorage.setItem(KUNCI_TEMA, baru);
    } catch {
      // Abaikan bila localStorage diblokir.
    }
    window.dispatchEvent(new Event(EVENT_TEMA));
  }

  return (
    <button
      type="button"
      onClick={toggleTema}
      aria-label={modeGelap ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
      aria-pressed={modeGelap}
      className="inline-flex items-center justify-center rounded-lg border border-garis bg-latar px-3 py-2 text-sm font-semibold text-teks transition-colors hover:border-utama hover:text-utama"
    >
      {modeGelap ? "Mode terang" : "Mode gelap"}
    </button>
  );
}

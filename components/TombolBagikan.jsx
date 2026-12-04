"use client";

import { useState } from "react";

export default function TombolBagikan({ namaProduk }) {
  const [statusPesan, setStatusPesan] = useState("");

  function tampilkanPesanSementara(pesan) {
    setStatusPesan(pesan);
    setTimeout(() => {
      setStatusPesan((saatIni) => (saatIni === pesan ? "" : saatIni));
    }, 2200);
  }

  function salinFallback(url) {
    const input = document.createElement("input");
    input.value = url;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    input.setSelectionRange(0, url.length);
    let berhasil = false;
    try {
      berhasil = document.execCommand("copy");
    } catch {
      berhasil = false;
    }
    document.body.removeChild(input);
    return berhasil;
  }

  async function bagikan() {
    if (typeof window === "undefined") return;
    const url = window.location.href;
    const teks = `Yuk ikut kuota grup ${namaProduk}`;

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: namaProduk, text: teks, url });
        return;
      } catch (err) {
        if (err?.name === "AbortError") {
          return;
        }
      }
    }

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        tampilkanPesanSementara("Link tersalin");
        return;
      }
    } catch {
      // Lanjut ke fallback execCommand.
    }

    if (salinFallback(url)) {
      tampilkanPesanSementara("Link tersalin");
    } else {
      tampilkanPesanSementara("Salin URL dari bilah alamat browser");
    }
  }

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={bagikan}
        className="inline-flex items-center justify-center rounded-lg border border-garis bg-latar px-3.5 py-2 text-sm font-semibold text-teks transition-colors hover:border-utama hover:text-utama"
      >
        Bagikan / Salin link
      </button>
      <span aria-live="polite" className="text-xs font-semibold text-utama">
        {statusPesan}
      </span>
    </div>
  );
}

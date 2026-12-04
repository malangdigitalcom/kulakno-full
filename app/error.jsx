"use client";

import Tombol from "@/components/Tombol";

export default function ErrorUmum({ reset }) {
  return (
    <div className="flex flex-col items-start gap-4 py-16">
      <h1 className="text-2xl font-extrabold text-bahaya">Terjadi gangguan sementara</h1>
      <p className="max-w-prose text-sm text-teks-lembut">
        Halaman belum dapat dimuat saat ini. Silakan coba muat ulang atau kembali ke beranda Kulakno.
      </p>
      <div className="flex flex-wrap gap-3">
        <Tombol type="button" onClick={() => reset()}>
          Coba lagi
        </Tombol>
        <Tombol href="/" varian="garis">
          Kembali ke beranda
        </Tombol>
      </div>
    </div>
  );
}

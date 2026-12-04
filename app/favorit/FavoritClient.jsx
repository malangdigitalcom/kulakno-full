"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import KartuProduk from "@/components/KartuProduk";
import { useFavorit } from "@/lib/useFavorit";

export default function FavoritClient() {
  const { favoritIds } = useFavorit();
  const [daftarProduk, setDaftarProduk] = useState([]);
  const [sedangMemuat, setSedangMemuat] = useState(false);

  const idsKunci = favoritIds.join(",");

  useEffect(() => {
    if (!idsKunci) return;
    let aktif = true;
    const controller = new AbortController();

    fetch(`/api/produk?ids=${encodeURIComponent(idsKunci)}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((json) => {
        if (!aktif) return;
        setDaftarProduk(json?.produk ?? []);
        setSedangMemuat(false);
      })
      .catch(() => {
        if (!aktif) return;
        setDaftarProduk([]);
        setSedangMemuat(false);
      });

    return () => {
      aktif = false;
      controller.abort();
    };
  }, [idsKunci]);

  if (favoritIds.length === 0) {
    return (
      <div className="rounded-2xl border border-garis bg-permukaan p-6 text-sm text-teks-lembut">
        <p>Belum ada favorit</p>
        <Link href="/" className="mt-3 inline-block font-semibold text-utama underline underline-offset-4">
          Jelajahi katalog bahan baku
        </Link>
      </div>
    );
  }

  const produkTampil = daftarProduk.filter((p) => favoritIds.includes(p.id));

  if (sedangMemuat && produkTampil.length === 0) {
    return <p className="text-sm text-teks-lembut">Memuat barang favorit...</p>;
  }

  if (produkTampil.length === 0) {
    return <p className="text-sm text-teks-lembut">Memuat barang favorit...</p>;
  }

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
      {produkTampil.map((produk) => (
        <KartuProduk key={produk.id} produk={produk} />
      ))}
    </div>
  );
}

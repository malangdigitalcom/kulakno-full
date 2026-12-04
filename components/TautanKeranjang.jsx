"use client";

import Link from "next/link";
import { useKeranjang } from "@/components/KeranjangProvider";

export default function TautanKeranjang() {
  const { totalQty } = useKeranjang();

  return (
    <Link
      href="/keranjang"
      className="inline-flex items-center justify-center rounded-lg border border-garis bg-latar px-3 py-2 text-sm font-semibold text-teks transition-colors hover:border-utama hover:text-utama"
    >
      Keranjang{totalQty > 0 ? ` (${totalQty})` : ""}
    </Link>
  );
}

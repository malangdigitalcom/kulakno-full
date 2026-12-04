"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ambilDataKeranjang } from "@/app/actions/keranjang";
import { useKeranjang } from "@/components/KeranjangProvider";
import Tombol from "@/components/Tombol";
import { formatRupiah } from "@/lib/format";

export default function KeranjangClient() {
  const { items, ubahQtyItem, hapusItem, kosongkanKeranjang } = useKeranjang();
  const [dataServer, setDataServer] = useState({
    items: [],
    ringkasan: { totalGrosir: 0, totalDp: 0, totalCod: 0 },
    memuat: true,
    error: null,
  });

  useEffect(() => {
    let aktif = true;
    ambilDataKeranjang(items).then((res) => {
      if (!aktif) return;
      setDataServer({
        items: res.items ?? [],
        ringkasan: res.ringkasan ?? { totalGrosir: 0, totalDp: 0, totalCod: 0 },
        memuat: false,
        error: res.error ?? null,
      });
    });
    return () => {
      aktif = false;
    };
  }, [items]);

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-garis bg-permukaan p-6 text-sm text-teks-lembut">
        <p>Keranjang Anda masih kosong.</p>
        <Link href="/" className="mt-3 inline-block font-semibold text-utama underline underline-offset-4">
          Jelajahi katalog bahan baku
        </Link>
      </div>
    );
  }

  const itemSiapCheckout = dataServer.items.filter((i) => i.tersedia);

  return (
    <div className="flex flex-col gap-6">
      {dataServer.error && (
        <p role="alert" className="rounded-lg border border-bahaya bg-permukaan px-4 py-3 text-sm text-bahaya">
          {dataServer.error}
        </p>
      )}

      <div className="flex flex-col gap-3">
        {dataServer.memuat ? (
          <p className="text-sm text-teks-lembut">Memuat harga dan sisa slot terbaru...</p>
        ) : (
          dataServer.items.map((item) => (
            <div
              key={`${item.produkId}-${item.varianId ?? "0"}-${item.varianLabel}`}
              className="flex flex-col gap-4 rounded-2xl border border-garis bg-latar p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3">
                <img
                  src={item.foto_url}
                  alt={item.nama}
                  className="h-16 w-16 shrink-0 rounded-lg bg-permukaan object-cover"
                />
                <div className="flex flex-col gap-1">
                  <Link href={`/produk/${item.produkId}`} className="font-semibold text-teks hover:text-utama">
                    {item.nama}
                  </Link>
                  {item.varianLabel && (
                    <span className="text-xs text-teks-lembut">Varian: {item.varianLabel}</span>
                  )}
                  <span className="text-xs text-teks-lembut">
                    {item.tersedia
                      ? `${formatRupiah(item.hargaSatuan)} / ${item.satuan} · Sisa ${item.sisaSlot} slot`
                      : `Tidak tersedia (${item.alasanTidakTersedia})`}
                  </span>
                  {item.qtyMelebihiStok && (
                    <span className="text-xs text-harga">
                      Jumlah disesuaikan dengan sisa slot tersedia ({item.sisaSlot}).
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                {item.tersedia && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={item.qty <= 1}
                      onClick={() => ubahQtyItem(item, item.qty - 1)}
                      aria-label={`Kurangi jumlah ${item.nama}`}
                      className="flex h-8 w-8 items-center justify-center rounded border border-garis bg-permukaan text-sm font-bold disabled:opacity-50"
                    >
                      -
                    </button>
                    <span className="min-w-[2rem] text-center text-sm font-semibold">{item.qty}</span>
                    <button
                      type="button"
                      disabled={item.qty >= item.sisaSlot}
                      onClick={() => ubahQtyItem(item, item.qty + 1)}
                      aria-label={`Tambah jumlah ${item.nama}`}
                      className="flex h-8 w-8 items-center justify-center rounded border border-garis bg-permukaan text-sm font-bold disabled:opacity-50"
                    >
                      +
                    </button>
                  </div>
                )}

                <div className="text-right text-xs">
                  <p className="text-sm font-bold text-teks">{formatRupiah(item.total)}</p>
                  <p className="text-utama">DP: {formatRupiah(item.nominalDp)}</p>
                  <p className="text-teks-lembut">COD: {formatRupiah(item.sisaCod)}</p>
                </div>

                <button
                  type="button"
                  onClick={() => hapusItem(item)}
                  className="rounded-lg border border-garis px-2.5 py-1.5 text-xs font-semibold text-bahaya hover:border-bahaya"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-garis bg-permukaan p-5">
        <div className="flex items-center justify-between text-sm">
          <span className="text-teks-lembut">Total harga grosir</span>
          <span className="font-bold text-teks">{formatRupiah(dataServer.ringkasan.totalGrosir)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-teks-lembut">Simulasi DP sekarang</span>
          <span className="font-bold text-utama">{formatRupiah(dataServer.ringkasan.totalDp)}</span>
        </div>
        <div className="flex items-center justify-between border-t border-garis pt-2 text-sm">
          <span className="text-teks-lembut">Sisa pelunasan COD saat serah terima</span>
          <span className="font-bold text-harga">{formatRupiah(dataServer.ringkasan.totalCod)}</span>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={kosongkanKeranjang}
            className="text-xs font-semibold text-bahaya underline underline-offset-4"
          >
            Kosongkan keranjang
          </button>
          {itemSiapCheckout.length > 0 ? (
            <Tombol href="/checkout">Lanjut ke Checkout DP</Tombol>
          ) : (
            <span className="text-xs font-semibold text-bahaya">
              Tidak ada barang aktif yang siap di-checkout.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

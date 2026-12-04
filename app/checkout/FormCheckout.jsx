"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { buatCheckout } from "@/app/actions/checkout";
import { ambilDataKeranjang } from "@/app/actions/keranjang";
import Input from "@/components/Input";
import { useKeranjang } from "@/components/KeranjangProvider";
import Tombol from "@/components/Tombol";
import { formatRupiah } from "@/lib/format";

export default function FormCheckout({ profilUmkm = null, sudahLoginUmkm = false }) {
  const router = useRouter();
  const { items, kosongkanKeranjang } = useKeranjang();
  const [keranjangServer, setKeranjangServer] = useState({
    items: [],
    ringkasan: { totalGrosir: 0, totalDp: 0, totalCod: 0 },
    memuat: true,
  });

  useEffect(() => {
    let aktif = true;
    ambilDataKeranjang(items).then((res) => {
      if (!aktif) return;
      setKeranjangServer({
        items: (res.items ?? []).filter((x) => x.tersedia),
        ringkasan: res.ringkasan ?? { totalGrosir: 0, totalDp: 0, totalCod: 0 },
        memuat: false,
      });
    });
    return () => {
      aktif = false;
    };
  }, [items]);

  const stateAwal = {
    ok: false,
    error: null,
    errors: {},
    poList: [],
    values: {
      nama_usaha: profilUmkm?.nama_usaha ?? "",
      jenis_usaha: profilUmkm?.jenis_usaha ?? "",
      no_wa: profilUmkm?.no_wa ?? "",
      alamat_pengiriman: profilUmkm?.alamat_pengiriman ?? "",
      nama_lengkap: "",
      email: "",
    },
  };

  const [state, formAction, sedangProses] = useActionState(
    async (prev, formData) => {
      const hasil = await buatCheckout(prev, formData);
      if (hasil?.ok) {
        kosongkanKeranjang();
      }
      return hasil;
    },
    stateAwal
  );

  useEffect(() => {
    if (!state?.ok) return;
    const tujuan = state.sudahLoginUmkm ? "/umkm" : "/login?dari=checkout";
    const timer = setTimeout(() => {
      router.push(tujuan);
    }, 2500);
    return () => clearTimeout(timer);
  }, [state?.ok, state?.sudahLoginUmkm, router]);

  if (state?.ok) {
    const tujuan = state.sudahLoginUmkm ? "/umkm" : "/login?dari=checkout";
    return (
      <div className="flex flex-col gap-4 rounded-2xl border border-utama bg-permukaan p-6">
        <h2 className="text-xl font-extrabold text-utama">Simulasi DP Berhasil!</h2>
        <p className="text-sm text-teks">{state.pesan}. Slot kuota Anda telah dikunci di server.</p>
        <div className="flex flex-col gap-2 rounded-xl border border-garis bg-latar p-4 text-sm">
          {(state.poList ?? []).map((po) => (
            <div key={po.kode_po} className="flex flex-wrap items-center justify-between gap-2 border-b border-garis pb-2 last:border-b-0 last:pb-0">
              <span className="font-bold text-teks">{po.kode_po}</span>
              <span className="text-teks-lembut">
                DP: <strong className="text-utama">{formatRupiah(po.nominal_dp)}</strong> · Sisa COD:{" "}
                <strong className="text-harga">{formatRupiah(po.sisa_cod)}</strong>
              </span>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Tombol href={tujuan}>
            {state.sudahLoginUmkm ? "Buka Dashboard UMKM" : "Masuk ke Akun UMKM"}
          </Tombol>
          <span className="text-xs text-teks-lembut">Mengalihkan otomatis...</span>
        </div>
      </div>
    );
  }

  if (!keranjangServer.memuat && keranjangServer.items.length === 0) {
    return (
      <div className="rounded-2xl border border-garis bg-permukaan p-6 text-sm text-teks-lembut">
        <p>Keranjang kosong atau tidak ada barang aktif untuk di-checkout.</p>
        <Link href="/" className="mt-3 inline-block font-semibold text-utama underline underline-offset-4">
          Kembali ke katalog
        </Link>
      </div>
    );
  }

  const values = state?.values ?? stateAwal.values;
  const errors = state?.errors ?? {};
  const payloadItems = JSON.stringify(
    keranjangServer.items.map((x) => ({ produkId: x.produkId, qty: x.qty }))
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <form action={formAction} className="flex flex-col gap-4 rounded-2xl border border-garis bg-latar p-5">
        <input type="hidden" name="items_json" value={payloadItems} />
        {state?.error && (
          <p role="alert" className="rounded-lg border border-bahaya bg-permukaan px-4 py-3 text-sm text-bahaya">
            {state.error}
          </p>
        )}

        <h2 className="text-lg font-bold">Data Usaha UMKM</h2>
        <div>
          <Input label="Nama usaha kuliner" name="nama_usaha" defaultValue={values.nama_usaha} required />
          {errors.nama_usaha && <p className="mt-1 text-xs text-bahaya">{errors.nama_usaha}</p>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Input
              label="Jenis usaha"
              name="jenis_usaha"
              placeholder="Kafe, Warkop, Katering, Warung"
              defaultValue={values.jenis_usaha}
              required
            />
            {errors.jenis_usaha && <p className="mt-1 text-xs text-bahaya">{errors.jenis_usaha}</p>}
          </div>
          <div>
            <Input label="Nomor WhatsApp" name="no_wa" placeholder="08xxxxxxxxxx" defaultValue={values.no_wa} required />
            {errors.no_wa && <p className="mt-1 text-xs text-bahaya">{errors.no_wa}</p>}
          </div>
        </div>
        <div>
          <Input
            label="Alamat pengiriman (Malang & sekitarnya)"
            name="alamat_pengiriman"
            textarea
            defaultValue={values.alamat_pengiriman}
            required
          />
          {errors.alamat_pengiriman && (
            <p className="mt-1 text-xs text-bahaya">{errors.alamat_pengiriman}</p>
          )}
        </div>

        {!sudahLoginUmkm && (
          <>
            <h2 className="mt-2 text-lg font-bold">Buat Akun UMKM</h2>
            <p className="text-xs text-teks-lembut">
              Sudah punya akun UMKM?{" "}
              <Link href="/login" className="font-semibold text-utama underline underline-offset-4">
                Masuk terlebih dahulu
              </Link>
              .
            </p>
            <div>
              <Input label="Nama lengkap" name="nama_lengkap" defaultValue={values.nama_lengkap} required />
              {errors.nama_lengkap && <p className="mt-1 text-xs text-bahaya">{errors.nama_lengkap}</p>}
            </div>
            <div>
              <Input label="Email" name="email" type="email" defaultValue={values.email} required />
              {errors.email && <p className="mt-1 text-xs text-bahaya">{errors.email}</p>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Input label="Password (minimal 8 karakter)" name="password" type="password" minLength={8} required />
                {errors.password && <p className="mt-1 text-xs text-bahaya">{errors.password}</p>}
              </div>
              <div>
                <Input label="Konfirmasi password" name="konfirmasi_password" type="password" minLength={8} required />
                {errors.konfirmasi_password && (
                  <p className="mt-1 text-xs text-bahaya">{errors.konfirmasi_password}</p>
                )}
              </div>
            </div>
          </>
        )}

        <Tombol type="submit" disabled={sedangProses || keranjangServer.memuat}>
          {sedangProses ? "Memproses Simulasi DP..." : "Bayar Simulasi DP & Kunci Slot"}
        </Tombol>
      </form>

      <aside className="flex flex-col gap-3 self-start rounded-2xl border border-garis bg-permukaan p-5 text-sm">
        <h2 className="text-base font-bold">Ringkasan Pesanan</h2>
        {keranjangServer.items.map((item) => (
          <div key={`${item.produkId}-${item.varianLabel}`} className="flex items-start justify-between gap-2 border-b border-garis pb-2">
            <div>
              <p className="font-semibold text-teks">{item.nama}</p>
              <p className="text-xs text-teks-lembut">
                {item.qty} {item.satuan}
                {item.varianLabel ? ` · ${item.varianLabel}` : ""}
              </p>
            </div>
            <span className="font-semibold text-teks">{formatRupiah(item.total)}</span>
          </div>
        ))}
        <div className="flex justify-between">
          <span className="text-teks-lembut">Total harga grosir</span>
          <span className="font-bold">{formatRupiah(keranjangServer.ringkasan.totalGrosir)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-teks-lembut">Simulasi DP sekarang</span>
          <span className="font-bold text-utama">{formatRupiah(keranjangServer.ringkasan.totalDp)}</span>
        </div>
        <div className="flex justify-between border-t border-garis pt-2">
          <span className="text-teks-lembut">Sisa COD serah terima</span>
          <span className="font-bold text-harga">{formatRupiah(keranjangServer.ringkasan.totalCod)}</span>
        </div>
      </aside>
    </div>
  );
}

"use client";

import { useActionState, useState, useTransition } from "react";
import { hapusKategori, tambahKategori, ubahKategori } from "@/app/admin/kategori/actions";
import Input from "@/components/Input";
import Tombol from "@/components/Tombol";

function BarisKategori({ item }) {
  const [sedangUbah, setSedangUbah] = useState(false);
  const [pesanHapus, setPesanHapus] = useState(null);
  const [sedangHapus, startHapus] = useTransition();

  const ubahDenganId = ubahKategori.bind(null, item.id);
  const [stateUbah, formActionUbah, sedangSimpanUbah] = useActionState(
    async (prev, fd) => {
      const res = await ubahDenganId(prev, fd);
      if (res?.sukses) {
        setSedangUbah(false);
      }
      return res;
    },
    { error: null, sukses: null }
  );

  function jalankanHapus() {
    setPesanHapus(null);
    startHapus(async () => {
      const res = await hapusKategori(item.id);
      if (!res?.ok) {
        setPesanHapus(res?.error || "Gagal menghapus kategori.");
      }
    });
  }

  return (
    <tr className="border-t border-garis align-top">
      <td className="px-4 py-3">
        {sedangUbah ? (
          <form action={formActionUbah} className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              name="nama"
              defaultValue={item.nama}
              maxLength={40}
              required
              className="rounded-lg border border-garis bg-latar px-3 py-1.5 text-sm text-teks focus:border-utama focus:outline-none"
            />
            <button
              type="submit"
              disabled={sedangSimpanUbah}
              className="rounded-lg bg-utama px-3 py-1.5 text-xs font-semibold text-white"
            >
              {sedangSimpanUbah ? "Menyimpan..." : "Simpan"}
            </button>
            <button
              type="button"
              onClick={() => setSedangUbah(false)}
              className="rounded-lg border border-garis px-3 py-1.5 text-xs font-semibold text-teks"
            >
              Batal
            </button>
            {stateUbah?.error && <p className="w-full text-xs text-bahaya">{stateUbah.error}</p>}
          </form>
        ) : (
          <div>
            <p className="font-semibold text-teks">{item.nama}</p>
            <p className="text-xs text-teks-lembut">/{item.slug}</p>
          </div>
        )}
      </td>
      <td className="px-4 py-3 text-teks-lembut">{item.jumlahProduk} produk</td>
      <td className="px-4 py-3">
        <div className="flex flex-col items-end gap-1">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setPesanHapus(null);
                setSedangUbah((v) => !v);
              }}
              className="rounded-lg border border-garis bg-latar px-3 py-1.5 text-xs font-semibold text-teks hover:border-utama hover:text-utama"
            >
              Ubah
            </button>
            <button
              type="button"
              disabled={sedangHapus}
              onClick={jalankanHapus}
              className="rounded-lg border border-garis bg-latar px-3 py-1.5 text-xs font-semibold text-bahaya hover:border-bahaya disabled:opacity-60"
            >
              {sedangHapus ? "Menghapus..." : "Hapus"}
            </button>
          </div>
          {pesanHapus && (
            <p role="alert" className="max-w-xs text-right text-xs text-bahaya">
              {pesanHapus}
            </p>
          )}
        </div>
      </td>
    </tr>
  );
}

export default function KelolaKategoriClient({ daftarKategori = [] }) {
  const [stateTambah, formActionTambah, sedangTambah] = useActionState(tambahKategori, {
    error: null,
    sukses: null,
  });

  return (
    <div className="flex flex-col gap-6">
      <form action={formActionTambah} className="flex max-w-md flex-col gap-3 rounded-2xl border border-garis bg-permukaan p-4">
        <Input
          label="Tambah kategori baru"
          name="nama"
          placeholder="Contoh: Bumbu & Saus"
          maxLength={40}
          required
        />
        {stateTambah?.error && (
          <p role="alert" className="text-xs text-bahaya">
            {stateTambah.error}
          </p>
        )}
        {stateTambah?.sukses && (
          <p role="status" className="text-xs font-semibold text-utama">
            {stateTambah.sukses}
          </p>
        )}
        <Tombol type="submit" className="self-start" disabled={sedangTambah}>
          {sedangTambah ? "Menambah..." : "Tambah kategori"}
        </Tombol>
      </form>

      {daftarKategori.length === 0 ? (
        <p className="rounded-xl border border-garis bg-permukaan p-5 text-sm text-teks-lembut">
          Belum ada kategori di tabel kategori.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-garis">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-permukaan text-teks-lembut">
              <tr>
                <th className="px-4 py-3 font-semibold">Nama &amp; Slug</th>
                <th className="px-4 py-3 font-semibold">Pemakaian</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {daftarKategori.map((item) => (
                <BarisKategori key={item.id} item={item} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

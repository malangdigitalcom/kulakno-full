"use client";

import { useActionState, useState } from "react";
import { buatDeskripsiAI } from "@/app/supplier/actions";
import Input from "@/components/Input";
import Tombol from "@/components/Tombol";

export default function FormProduk({
  produk = {},
  fotoTambahanAwal = [],
  daftarKategori = [],
  action,
  labelTombol = "Simpan barang",
  batalHref = "/supplier",
  mode = "tambah",
  kunciHargaDanTarget = false,
}) {
  const stateAwal = {
    error: null,
    errors: {},
    values: {
      nama: produk.nama ?? "",
      kategori: produk.kategori ?? "",
      satuan: produk.satuan ?? "",
      harga: produk.harga ?? "",
      harga_grosir: produk.harga_grosir ?? "",
      target_kuota: produk.target_kuota ?? "",
      dp_persen: produk.dp_persen ?? 30,
      foto_url: produk.foto_url ?? "",
      deskripsi: produk.deskripsi ?? "",
    },
  };

  const [state, formAction, sedangMemproses] = useActionState(action, stateAwal);
  const values = state?.values ?? stateAwal.values;
  const errors = state?.errors ?? {};

  const [deskripsi, setDeskripsi] = useState(values.deskripsi ?? "");
  const [pratinjauFoto, setPratinjauFoto] = useState(values.foto_url || "");
  const [daftarFotoTambahan, setDaftarFotoTambahan] = useState(
    fotoTambahanAwal.length > 0 ? fotoTambahanAwal : []
  );
  const [aiState, aiFormAction, sedangBuatAi] = useActionState(
    async (prev, formData) => {
      const hasil = await buatDeskripsiAI(prev, formData);
      if (hasil?.deskripsi) {
        setDeskripsi(hasil.deskripsi);
      }
      return hasil;
    },
    { error: null, deskripsi: null }
  );

  return (
    <form action={formAction} encType="multipart/form-data" className="flex max-w-xl flex-col gap-4">
      {state?.error && (
        <p
          role="alert"
          className="rounded-lg border border-bahaya bg-permukaan px-4 py-3 text-sm text-bahaya"
        >
          {state.error}
        </p>
      )}

      <div>
        <Input
          label="Nama barang"
          name="nama"
          defaultValue={values.nama}
          maxLength={120}
          error={errors.nama}
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          {daftarKategori.length > 0 ? (
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Kategori
              <select
                name="kategori"
                defaultValue={values.kategori}
                disabled={kunciHargaDanTarget}
                aria-invalid={errors.kategori ? "true" : undefined}
                aria-describedby={errors.kategori ? "error-kategori" : undefined}
                required
                className={`w-full rounded-lg border bg-latar px-3 py-2.5 text-base text-teks focus:outline-none ${
                  errors.kategori ? "border-bahaya focus:border-bahaya" : "border-garis focus:border-utama"
                }`}
              >
                <option value="">Pilih kategori</option>
                {daftarKategori.map((kat) => (
                  <option key={kat} value={kat}>
                    {kat}
                  </option>
                ))}
              </select>
              {errors.kategori && (
                <span id="error-kategori" className="text-xs font-normal text-bahaya">
                  {errors.kategori}
                </span>
              )}
            </label>
          ) : (
            <Input
              label="Kategori"
              name="kategori"
              placeholder="Bahan Pokok, Kemasan, Kopi & Minuman"
              defaultValue={values.kategori}
              error={errors.kategori}
              required
            />
          )}
        </div>
        <div>
          <Input
            label="Satuan"
            name="satuan"
            placeholder="karung, pack besar, kg, jerigen"
            defaultValue={values.satuan}
            error={errors.satuan}
            required
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Input
            label="Harga normal (Rp)"
            name="harga"
            type="number"
            min="1"
            defaultValue={values.harga}
            readOnly={kunciHargaDanTarget}
            error={errors.harga}
            required
          />
        </div>
        <div>
          <Input
            label="Harga grosir kuota 100% (Rp)"
            name="harga_grosir"
            type="number"
            min="1"
            defaultValue={values.harga_grosir}
            readOnly={kunciHargaDanTarget}
            error={errors.harga_grosir}
            required
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Input
            label="Target kuota 100% (slot)"
            name="target_kuota"
            type="number"
            min="1"
            defaultValue={values.target_kuota}
            readOnly={kunciHargaDanTarget}
            error={errors.target_kuota}
            required
          />
        </div>
        <div>
          <Input
            label="Persentase DP (%)"
            name="dp_persen"
            type="number"
            min="0"
            max="100"
            defaultValue={values.dp_persen}
            readOnly={mode === "ubah"}
            error={errors.dp_persen}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2 rounded-xl border border-garis bg-permukaan p-3.5">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Unggah foto utama (JPG, PNG, WebP, maks 2 MB)
          <input
            type="file"
            name="foto"
            accept="image/jpeg,image/png,image/webp,image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setPratinjauFoto(URL.createObjectURL(file));
              }
            }}
            className="w-full rounded-lg border border-garis bg-latar px-3 py-2 text-sm text-teks"
          />
        </label>
        {errors.foto && <p className="text-xs text-bahaya">{errors.foto}</p>}
        {pratinjauFoto && (
          <img
            src={pratinjauFoto}
            alt="Pratinjau foto barang"
            className="h-28 w-28 rounded-lg border border-garis bg-latar object-cover"
          />
        )}
        <Input
          label="Atau isi link foto utama"
          name="foto_url"
          placeholder="https://... atau /produk/kopi.svg"
          defaultValue={values.foto_url}
        />
        {errors.foto_url && <p className="mt-1 text-xs text-bahaya">{errors.foto_url}</p>}
      </div>

      <div className="flex flex-col gap-2 rounded-xl border border-garis bg-permukaan p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-teks">Foto tambahan galeri (opsional)</span>
          <button
            type="button"
            onClick={() => setDaftarFotoTambahan((prev) => [...prev, ""])}
            className="rounded-lg border border-garis bg-latar px-2.5 py-1 text-xs font-semibold text-utama hover:border-utama"
          >
            + Tambah foto
          </button>
        </div>
        {daftarFotoTambahan.map((url, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <input
              type="text"
              name="foto_tambahan"
              value={url}
              onChange={(e) =>
                setDaftarFotoTambahan((prev) =>
                  prev.map((item, i) => (i === idx ? e.target.value : item))
                )
              }
              placeholder="https://... atau /produk/lainnya.svg"
              className="flex-1 rounded-lg border border-garis bg-latar px-3 py-2 text-sm text-teks placeholder:text-teks-lembut focus:border-utama focus:outline-none"
            />
            <button
              type="button"
              onClick={() =>
                setDaftarFotoTambahan((prev) => prev.filter((_, i) => i !== idx))
              }
              className="rounded-lg border border-garis bg-latar px-2.5 py-2 text-xs font-semibold text-bahaya hover:border-bahaya"
            >
              Hapus
            </button>
          </div>
        ))}
        {errors.foto_tambahan && <p className="text-xs text-bahaya">{errors.foto_tambahan}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold">Deskripsi spesifikasi</span>
          <button
            type="submit"
            formAction={aiFormAction}
            formNoValidate
            disabled={sedangBuatAi || sedangMemproses}
            className="inline-flex items-center justify-center rounded-lg border border-utama bg-permukaan px-3 py-1.5 text-xs font-semibold text-utama transition-colors hover:bg-utama hover:text-white disabled:opacity-60"
          >
            {sedangBuatAi ? "Membuat deskripsi..." : "Buat deskripsi dengan AI"}
          </button>
        </div>
        <textarea
          name="deskripsi"
          rows={4}
          value={deskripsi}
          onChange={(e) => setDeskripsi(e.target.value)}
          className="w-full rounded-lg border border-garis bg-latar px-3 py-2.5 text-base text-teks placeholder:text-teks-lembut focus:border-utama focus:outline-none"
        />
        {aiState?.error && (
          <p role="alert" className="text-xs text-bahaya">
            {aiState.error}
          </p>
        )}
        {errors.deskripsi && <p className="text-xs text-bahaya">{errors.deskripsi}</p>}
      </div>

      <div className="flex flex-wrap gap-3">
        <Tombol type="submit" disabled={sedangMemproses || sedangBuatAi}>
          {sedangMemproses ? "Menyimpan..." : labelTombol}
        </Tombol>
        <Tombol href={batalHref} varian="garis">
          Batal
        </Tombol>
      </div>
    </form>
  );
}

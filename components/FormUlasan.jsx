"use client";

import { useActionState, useState } from "react";
import { kirimUlasan } from "@/app/actions/ulasan";
import Input from "@/components/Input";
import Tombol from "@/components/Tombol";

export default function FormUlasan({ produkId, namaDefault = "" }) {
  const [rating, setRating] = useState(5);
  const actionDenganId = kirimUlasan.bind(null, produkId);
  const [state, formAction, sedangProses] = useActionState(actionDenganId, {
    ok: false,
    error: null,
    errors: {},
    sukses: null,
  });

  const errors = state?.errors ?? {};

  return (
    <form action={formAction} className="flex flex-col gap-4 rounded-2xl border border-garis bg-permukaan p-5">
      <h3 className="text-base font-bold">Tulis Ulasan &amp; Rating</h3>

      {state?.error && (
        <p role="alert" className="rounded-lg border border-bahaya bg-latar px-3 py-2 text-xs text-bahaya">
          {state.error}
        </p>
      )}
      {state?.sukses && (
        <p role="status" className="rounded-lg border border-utama bg-latar px-3 py-2 text-xs font-semibold text-utama">
          {state.sukses}
        </p>
      )}

      <input type="text" name="website_hp" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <Input
        label="Nama / Nama Usaha UMKM"
        name="nama"
        maxLength={50}
        defaultValue={namaDefault}
        error={errors.nama}
        required
      />

      <fieldset className="flex flex-col gap-1.5">
        <legend className="text-sm font-semibold">Rating (1–5 bintang)</legend>
        <input type="hidden" name="rating" value={rating} />
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((bintang) => (
            <button
              key={bintang}
              type="button"
              onClick={() => setRating(bintang)}
              aria-pressed={rating === bintang}
              className={`rounded-lg border px-3 py-1.5 text-sm font-bold transition-colors ${
                rating >= bintang
                  ? "border-harga bg-harga-latar text-harga"
                  : "border-garis bg-latar text-teks-lembut"
              }`}
            >
              ★ {bintang}
            </button>
          ))}
        </div>
        {errors.rating && <p className="text-xs text-bahaya">{errors.rating}</p>}
      </fieldset>

      <Input
        label="Komentar (10–500 karakter)"
        name="komentar"
        textarea
        minLength={10}
        maxLength={500}
        error={errors.komentar}
        required
      />

      <Tombol type="submit" className="self-start" disabled={sedangProses}>
        {sedangProses ? "Mengirim..." : "Kirim ulasan"}
      </Tombol>
    </form>
  );
}

"use client";

import { useActionState } from "react";
import { simpanPengaturan } from "@/app/admin/pengaturan/actions";
import Input from "@/components/Input";
import Tombol from "@/components/Tombol";

const INITIAL_STATE = { ok: false, pesan: "", errors: {} };

export default function FormPengaturan({ pengaturan }) {
  const [state, formAction, pending] = useActionState(simpanPengaturan, INITIAL_STATE);

  return (
    <form
      action={formAction}
      className="flex max-w-xl flex-col gap-4 rounded-2xl border border-garis bg-permukaan p-5"
    >
      <Input
        id="pengaturan-nama"
        name="nama"
        label="Nama layanan / platform *"
        defaultValue={pengaturan.nama}
        error={state.errors?.nama}
        required
      />

      <Input
        id="pengaturan-no-wa"
        name="no_wa"
        label="Nomor WhatsApp Admin resmi *"
        defaultValue={pengaturan.no_wa}
        error={state.errors?.no_wa}
        required
        placeholder="Contoh: 6281234567890 atau 081234567890"
        hint="Otomatis dinormalisasi ke format 62... (10–15 digit angka)."
      />

      <Input
        id="pengaturan-jam"
        name="jam_operasional"
        label="Jam operasional *"
        defaultValue={pengaturan.jam_operasional}
        error={state.errors?.jam_operasional}
        required
        placeholder="Setiap hari, 08.00–20.00"
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="pengaturan-alamat" className="text-sm font-medium text-teks">
          Alamat operasional / gudang distribusi Kulakno *
        </label>
        <textarea
          id="pengaturan-alamat"
          name="alamat"
          rows={3}
          required
          defaultValue={pengaturan.alamat}
          className="rounded-lg border border-garis bg-latar px-3 py-2 text-sm text-teks"
        />
        {state.errors?.alamat && (
          <p className="text-xs text-bahaya">{state.errors.alamat}</p>
        )}
      </div>

      {state.pesan && (
        <p
          role="status"
          className={`text-sm font-medium ${state.ok ? "text-utama" : "text-bahaya"}`}
        >
          {state.pesan}
        </p>
      )}

      <div>
        <Tombol type="submit" disabled={pending}>
          {pending ? "Menyimpan..." : "Simpan Pengaturan"}
        </Tombol>
      </div>
    </form>
  );
}

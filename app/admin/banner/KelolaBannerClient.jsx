"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { hapusBanner, simpanBanner, toggleStatusBanner } from "@/app/admin/banner/actions";
import Input from "@/components/Input";
import Tombol from "@/components/Tombol";

const INITIAL_STATE = { ok: false, pesan: "", errors: {} };

export default function KelolaBannerClient({ daftarBanner }) {
  const router = useRouter();
  const [sedangEdit, setSedangEdit] = useState(null);
  const [konfirmasiHapusId, setKonfirmasiHapusId] = useState(null);
  const [pesanAksi, setPesanAksi] = useState("");
  const [pending, startTransition] = useTransition();

  const [state, formAction, sedangSimpan] = useActionState(async (prev, fd) => {
    const res = await simpanBanner(prev, fd);
    if (res.ok) {
      setSedangEdit(null);
      router.refresh();
    }
    return res;
  }, INITIAL_STATE);

  function mulaiEdit(banner) {
    setSedangEdit(banner);
    setPesanAksi("");
  }

  function handleToggle(banner) {
    setPesanAksi("");
    startTransition(async () => {
      const res = await toggleStatusBanner(banner.id, !banner.aktif);
      setPesanAksi(res.pesan || "");
      if (res.ok) router.refresh();
    });
  }

  function handleHapus(id) {
    setPesanAksi("");
    startTransition(async () => {
      const res = await hapusBanner(id);
      setKonfirmasiHapusId(null);
      setPesanAksi(res.pesan || "");
      if (res.ok) router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-8">
      <form
        key={sedangEdit ? `edit-${sedangEdit.id}` : "baru"}
        action={formAction}
        className="flex max-w-2xl flex-col gap-4 rounded-2xl border border-garis bg-permukaan p-5"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">
            {sedangEdit ? `Ubah Banner: ${sedangEdit.judul}` : "Tambah Banner Baru"}
          </h2>
          {sedangEdit && (
            <button
              type="button"
              onClick={() => setSedangEdit(null)}
              className="text-xs font-semibold text-teks-lembut underline hover:text-teks"
            >
              Batal ubah
            </button>
          )}
        </div>

        {sedangEdit && <input type="hidden" name="id" value={sedangEdit.id} />}

        <Input
          id="banner-judul"
          name="judul"
          label="Judul banner *"
          defaultValue={sedangEdit?.judul ?? ""}
          error={state.errors?.judul}
          required
          placeholder="Contoh: Promo Kuota Minyak Goreng Minggu Ini"
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="banner-teks" className="text-sm font-medium text-teks">
            Teks deskripsi singkat (opsional)
          </label>
          <textarea
            id="banner-teks"
            name="teks"
            rows={2}
            defaultValue={sedangEdit?.teks ?? ""}
            placeholder="Keterangan singkat promo atau info jadwal PO..."
            className="rounded-lg border border-garis bg-latar px-3 py-2 text-sm text-teks"
          />
          {state.errors?.teks && (
            <p className="text-xs text-bahaya">{state.errors.teks}</p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="banner-tautan"
            name="tautan"
            label="Tautan saat diklik (opsional)"
            defaultValue={sedangEdit?.tautan ?? ""}
            error={state.errors?.tautan}
            placeholder="/kategori/minyak atau https://..."
          />
          <Input
            id="banner-urutan"
            name="urutan"
            type="number"
            min={0}
            label="Urutan tampil"
            defaultValue={sedangEdit?.urutan ?? 0}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="banner-foto" className="text-sm font-medium text-teks">
              Unggah gambar banner (JPG/PNG/WebP, maks 2 MB)
            </label>
            <input
              id="banner-foto"
              name="foto"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="rounded-lg border border-garis bg-latar px-3 py-2 text-sm text-teks"
            />
            {state.errors?.foto && (
              <p className="text-xs text-bahaya">{state.errors.foto}</p>
            )}
          </div>

          <Input
            id="banner-gambar-url"
            name="gambar_url"
            label="Atau link gambar (https:// atau /)"
            defaultValue={sedangEdit?.gambar_url ?? ""}
            error={state.errors?.gambar_url}
            placeholder="https://... atau /images/..."
          />
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-teks">
          <input
            type="checkbox"
            name="aktif"
            defaultChecked={sedangEdit ? Boolean(sedangEdit.aktif) : true}
            className="h-4 w-4 rounded border-garis"
          />
          <span>Banner aktif ditampilkan di beranda</span>
        </label>

        {state.pesan && (
          <p
            role="status"
            className={`text-sm font-medium ${state.ok ? "text-utama" : "text-bahaya"}`}
          >
            {state.pesan}
          </p>
        )}

        <div>
          <Tombol type="submit" disabled={sedangSimpan}>
            {sedangSimpan ? "Menyimpan..." : sedangEdit ? "Simpan Perubahan" : "Tambah Banner"}
          </Tombol>
        </div>
      </form>

      {pesanAksi && (
        <p role="status" className="text-sm font-medium text-utama">
          {pesanAksi}
        </p>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">Daftar Banner ({daftarBanner.length})</h2>
        {daftarBanner.length === 0 ? (
          <p className="rounded-xl border border-garis bg-permukaan px-4 py-6 text-sm text-teks-lembut">
            Belum ada banner promo.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {daftarBanner.map((b) => (
              <article
                key={b.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-garis bg-permukaan p-4"
              >
                <div className="flex flex-col gap-2">
                  {b.gambar_url && (
                    <img
                      src={b.gambar_url}
                      alt={b.judul}
                      className="h-36 w-full rounded-xl border border-garis object-cover"
                    />
                  )}
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-teks">{b.judul}</h3>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        b.aktif
                          ? "bg-utama/15 text-utama"
                          : "border border-garis text-teks-lembut"
                      }`}
                    >
                      {b.aktif ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>
                  {b.teks && <p className="text-sm text-teks-lembut">{b.teks}</p>}
                  <p className="text-xs text-teks-lembut">
                    Urutan: {b.urutan} {b.tautan ? `· Tautan: ${b.tautan}` : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-garis pt-3 text-xs">
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => mulaiEdit(b)}
                    className="rounded-lg border border-garis px-3 py-1.5 font-semibold hover:border-utama"
                  >
                    Ubah
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => handleToggle(b)}
                    className="rounded-lg border border-garis px-3 py-1.5 font-semibold hover:border-utama"
                  >
                    {b.aktif ? "Nonaktifkan" : "Aktifkan"}
                  </button>

                  {konfirmasiHapusId === b.id ? (
                    <span className="ml-auto inline-flex items-center gap-2">
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => handleHapus(b.id)}
                        className="rounded-lg bg-bahaya px-3 py-1.5 font-semibold text-white"
                      >
                        Yakin hapus
                      </button>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => setKonfirmasiHapusId(null)}
                        className="rounded-lg border border-garis px-2.5 py-1.5"
                      >
                        Batal
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => setKonfirmasiHapusId(b.id)}
                      className="ml-auto rounded-lg border border-bahaya px-3 py-1.5 font-semibold text-bahaya"
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  tambahAdminBaru,
  toggleAktifAkun,
  toggleIzinUploadSupplier,
  ubahRoleAkun,
  verifikasiSupplier,
} from "@/app/admin/akun/actions";
import Input from "@/components/Input";
import Tombol from "@/components/Tombol";

const INITIAL_STATE = { ok: false, pesan: "", errors: {} };

export default function KelolaAkunClient({
  daftarAkun,
  adminSaatIniId,
  q,
  roleFilter,
}) {
  const router = useRouter();
  const [pesanAksi, setPesanAksi] = useState("");
  const [errorAksi, setErrorAksi] = useState("");
  const [konfirmasiRole, setKonfirmasiRole] = useState(null);
  const [pending, startTransition] = useTransition();

  const [stateAdmin, formAdminAction, pendingAdmin] = useActionState(
    async (prev, fd) => {
      const res = await tambahAdminBaru(prev, fd);
      if (res.ok) router.refresh();
      return res;
    },
    INITIAL_STATE
  );

  function jalankanAksi(fn) {
    setPesanAksi("");
    setErrorAksi("");
    startTransition(async () => {
      const res = await fn();
      if (res?.ok) {
        setPesanAksi(res.message || "Perubahan berhasil disimpan.");
        setKonfirmasiRole(null);
        router.refresh();
      } else {
        setErrorAksi(res?.error || "Gagal memproses aksi.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-8">
      <form
        action={formAdminAction}
        className="flex flex-col gap-4 rounded-2xl border border-garis bg-permukaan p-5"
      >
        <h2 className="text-lg font-bold">Tambah Admin Baru</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Input
            id="admin-nama"
            name="nama_lengkap"
            label="Nama lengkap *"
            error={stateAdmin.errors?.nama_lengkap}
            required
          />
          <Input
            id="admin-email"
            name="email"
            type="email"
            label="Email admin *"
            error={stateAdmin.errors?.email}
            required
          />
          <Input
            id="admin-password"
            name="password"
            type="password"
            minLength={8}
            label="Password sementara *"
            error={stateAdmin.errors?.password}
            required
            hint="Minimal 8 karakter"
          />
        </div>
        {stateAdmin.pesan && (
          <p
            role="status"
            className={`text-sm font-medium ${stateAdmin.ok ? "text-utama" : "text-bahaya"}`}
          >
            {stateAdmin.pesan}
          </p>
        )}
        <div>
          <Tombol type="submit" disabled={pendingAdmin}>
            {pendingAdmin ? "Membuat akun..." : "Tambah Admin"}
          </Tombol>
        </div>
      </form>

      <form action="/admin/akun" method="get" className="flex flex-wrap items-end gap-3">
        <div className="flex flex-1 flex-col gap-1">
          <label htmlFor="cari-akun" className="text-xs font-semibold text-teks-lembut">
            Cari email atau nama
          </label>
          <input
            id="cari-akun"
            name="q"
            defaultValue={q}
            placeholder="Ketik email atau nama pengguna..."
            className="h-10 rounded-lg border border-garis bg-latar px-3 text-sm text-teks"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="filter-role" className="text-xs font-semibold text-teks-lembut">
            Role
          </label>
          <select
            id="filter-role"
            name="role"
            defaultValue={roleFilter}
            className="h-10 rounded-lg border border-garis bg-latar px-3 text-sm text-teks"
          >
            <option value="">Semua role</option>
            <option value="umkm">UMKM</option>
            <option value="supplier">Supplier</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <Tombol type="submit">Cari</Tombol>
      </form>

      {(pesanAksi || errorAksi) && (
        <p
          role="status"
          className={`rounded-lg border px-4 py-3 text-sm font-medium ${
            errorAksi
              ? "border-bahaya bg-permukaan text-bahaya"
              : "border-utama bg-permukaan text-utama"
          }`}
        >
          {errorAksi || pesanAksi}
        </p>
      )}

      {daftarAkun.length === 0 ? (
        <p className="rounded-xl border border-garis bg-permukaan px-4 py-6 text-sm text-teks-lembut">
          Tidak ada pengguna yang cocok.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {daftarAkun.map((akun) => {
            const adalahDiriSendiri = akun.user_id === adminSaatIniId;
            const sup = akun.supplier;
            const sedangKonfirmasiRole =
              konfirmasiRole?.userId === akun.user_id ? konfirmasiRole.roleBaru : null;

            return (
              <article
                key={akun.user_id}
                className="flex flex-col gap-3 rounded-2xl border border-garis bg-permukaan p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-teks">
                      {akun.nama_lengkap || "(Tanpa nama)"}{" "}
                      {adalahDiriSendiri && (
                        <span className="ml-1 rounded-full bg-utama/15 px-2 py-0.5 text-xs font-semibold text-utama">
                          Anda
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-teks-lembut">{akun.email}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full border border-garis bg-latar px-2.5 py-1 font-semibold uppercase">
                      {akun.role}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 font-semibold ${
                        akun.aktif
                          ? "bg-utama/15 text-utama"
                          : "border border-bahaya text-bahaya"
                      }`}
                    >
                      {akun.aktif ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>
                </div>

                {sup && (
                  <div className="rounded-xl border border-garis bg-latar p-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-teks">
                        Mitra {sup.kode_mitra} — {sup.nama_usaha}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <span className="rounded-full border border-garis px-2.5 py-0.5 font-semibold">
                          Verifikasi: {sup.status_verifikasi}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-semibold ${
                            sup.izin_upload
                              ? "bg-utama/15 text-utama"
                              : "border border-garis text-teks-lembut"
                          }`}
                        >
                          Izin upload: {sup.izin_upload ? "Aktif" : "Nonaktif"}
                        </span>
                      </div>
                    </div>
                    <p className="mt-1 text-teks-lembut">
                      WA: {sup.kontak_wa} · Gudang: {sup.alamat_gudang}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {sup.status_verifikasi !== "terverifikasi" && (
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() =>
                            jalankanAksi(() =>
                              verifikasiSupplier(sup.id, "terverifikasi", true)
                            )
                          }
                          className="rounded-lg bg-utama px-3 py-1.5 font-semibold text-white"
                        >
                          Verifikasi &amp; Buka Izin
                        </button>
                      )}
                      {sup.status_verifikasi !== "diblokir" && (
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() =>
                            jalankanAksi(() => verifikasiSupplier(sup.id, "diblokir", false))
                          }
                          className="rounded-lg border border-bahaya px-3 py-1.5 font-semibold text-bahaya"
                        >
                          Tolak / Blokir
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={pending || sup.status_verifikasi !== "terverifikasi"}
                        onClick={() =>
                          jalankanAksi(() =>
                            toggleIzinUploadSupplier(sup.id, !sup.izin_upload)
                          )
                        }
                        className="rounded-lg border border-garis px-3 py-1.5 font-semibold disabled:opacity-50"
                      >
                        {sup.izin_upload ? "Cabut Izin Upload" : "Aktifkan Izin Upload"}
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-garis pt-3 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-teks-lembut">Ubah role:</span>
                    {["umkm", "supplier", "admin"].map((r) => (
                      <button
                        key={r}
                        type="button"
                        disabled={pending || akun.role === r || (adalahDiriSendiri && r !== "admin")}
                        onClick={() =>
                          setKonfirmasiRole({ userId: akun.user_id, roleBaru: r })
                        }
                        className={`rounded-lg border px-2.5 py-1 font-semibold uppercase disabled:opacity-40 ${
                          sedangKonfirmasiRole === r
                            ? "border-utama bg-utama/10 text-utama"
                            : "border-garis"
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                    {sedangKonfirmasiRole && (
                      <span className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() =>
                            jalankanAksi(() =>
                              ubahRoleAkun(akun.user_id, sedangKonfirmasiRole)
                            )
                          }
                          className="rounded-lg bg-utama px-2.5 py-1 font-semibold text-white"
                        >
                          Konfirmasi &rarr; {sedangKonfirmasiRole}
                        </button>
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() => setKonfirmasiRole(null)}
                          className="rounded-lg border border-garis px-2 py-1"
                        >
                          Batal
                        </button>
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={pending || (adalahDiriSendiri && akun.aktif)}
                    onClick={() =>
                      jalankanAksi(() => toggleAktifAkun(akun.user_id, !akun.aktif))
                    }
                    className={`rounded-lg border px-3 py-1.5 font-semibold disabled:opacity-40 ${
                      akun.aktif
                        ? "border-bahaya text-bahaya"
                        : "border-utama text-utama"
                    }`}
                  >
                    {akun.aktif ? "Nonaktifkan Akun" : "Aktifkan Akun"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

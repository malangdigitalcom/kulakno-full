import Link from "next/link";
import TombolModerasiUlasan from "@/app/admin/ulasan/TombolModerasiUlasan";
import NavAdmin from "@/components/NavAdmin";
import Paginasi from "@/components/Paginasi";
import { requireRole } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanModerasiUlasan({ searchParams }) {
  const { supabase } = await requireRole("admin");
  const sp = await searchParams;
  const status = ["semua", "tampil", "tersembunyi"].includes(sp?.status) ? sp.status : "semua";
  const halaman = Math.max(1, Number.parseInt(String(sp?.halaman ?? "1"), 10) || 1);
  const perHalaman = 10;
  const from = (halaman - 1) * perHalaman;
  const to = from + perHalaman - 1;

  let query = supabase
    .from("ulasan")
    .select("id, produk_id, nama, rating, komentar, terverifikasi_po, tampil, created_at, produk (nama)", {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (status === "tampil") query = query.eq("tampil", true);
  if (status === "tersembunyi") query = query.eq("tampil", false);

  const { data: daftarUlasan, count, error } = await query;
  const totalHalaman = Math.max(1, Math.ceil((count ?? 0) / perHalaman));

  return (
    <div className="flex flex-col gap-6 py-8">
      <NavAdmin />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Moderasi Ulasan</h1>
          <p className="mt-1 text-sm text-teks-lembut">
            Sembunyikan atau hapus ulasan yang melanggar aturan. Ulasan tersembunyi tidak tampil dan tidak dihitung di rata-rata.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          {[
            { kode: "semua", label: "Semua" },
            { kode: "tampil", label: "Tampil" },
            { kode: "tersembunyi", label: "Tersembunyi" },
          ].map((opsi) => (
            <Link
              key={opsi.kode}
              href={opsi.kode === "semua" ? "/admin/ulasan" : `/admin/ulasan?status=${opsi.kode}`}
              className={`rounded-lg border px-3 py-1.5 ${
                status === opsi.kode
                  ? "border-utama bg-utama text-white"
                  : "border-garis bg-latar text-teks hover:border-utama"
              }`}
            >
              {opsi.label}
            </Link>
          ))}
        </div>
      </div>

      {error ? (
        <p role="alert" className="rounded-lg border border-bahaya bg-permukaan px-4 py-3 text-sm text-bahaya">
          Gagal memuat ulasan. Pastikan blok SQL -- US-38 sudah dijalankan.
        </p>
      ) : (daftarUlasan ?? []).length === 0 ? (
        <p className="rounded-xl border border-garis bg-permukaan p-5 text-sm text-teks-lembut">
          Belum ada ulasan pada filter ini.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-garis">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead className="bg-permukaan text-teks-lembut">
              <tr>
                <th className="px-4 py-3 font-semibold">Produk &amp; Pengulas</th>
                <th className="px-4 py-3 font-semibold">Rating</th>
                <th className="px-4 py-3 font-semibold">Komentar</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {(daftarUlasan ?? []).map((u) => (
                <tr key={u.id} className="border-t border-garis align-top">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-teks">{u.produk?.nama ?? `Produk #${u.produk_id}`}</p>
                    <p className="text-xs text-teks-lembut">
                      {u.nama} · {new Date(u.created_at).toLocaleString("id-ID")}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-bold text-harga">★ {u.rating}</td>
                  <td className="max-w-sm px-4 py-3 text-xs text-teks-lembut">{u.komentar}</td>
                  <td className="px-4 py-3 text-xs font-semibold">
                    {u.tampil ? "Tampil" : "Tersembunyi"}
                  </td>
                  <td className="px-4 py-3">
                    <TombolModerasiUlasan ulasan={u} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Paginasi
        actionPath="/admin/ulasan"
        halaman={halaman}
        totalHalaman={totalHalaman}
        params={{ status: status !== "semua" ? status : "" }}
      />
    </div>
  );
}

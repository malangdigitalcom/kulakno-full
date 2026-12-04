import NavAdmin from "@/components/NavAdmin";
import Paginasi from "@/components/Paginasi";
import Tombol from "@/components/Tombol";
import { buatClientAdmin } from "@/lib/supabase/admin";
import { requireRole } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanLogAdmin({ searchParams }) {
  await requireRole("admin");
  const sp = await searchParams;
  const aksiFilter = String(sp?.aksi ?? "").trim();
  const halamanReq = Math.max(1, Number.parseInt(String(sp?.halaman ?? "1"), 10) || 1);
  const perHalaman = 50;

  let daftarLog = [];
  let daftarAksiUnik = [];
  let totalLog = 0;
  let petaEmail = new Map();
  let pesanError = null;

  try {
    const supabaseAdmin = buatClientAdmin();

    const [{ data: aksiRows }, queryLogs] = await Promise.all([
      supabaseAdmin.from("log_aktivitas").select("aksi").limit(500),
      (() => {
        let q = supabaseAdmin
          .from("log_aktivitas")
          .select("id, aktor_user_id, aktor_role, aksi, target_tabel, target_id, catatan, created_at", {
            count: "exact",
          });
        if (aksiFilter) {
          q = q.eq("aksi", aksiFilter);
        }
        const dari = (halamanReq - 1) * perHalaman;
        return q.order("created_at", { ascending: false }).range(dari, dari + perHalaman - 1);
      })(),
    ]);

    daftarAksiUnik = Array.from(
      new Set((aksiRows ?? []).map((r) => r.aksi).filter(Boolean))
    ).sort();

    if (queryLogs.error) {
      pesanError = "Gagal mengambil data log aktivitas dari database.";
    } else {
      daftarLog = queryLogs.data ?? [];
      totalLog = queryLogs.count ?? 0;

      const userIds = Array.from(
        new Set(daftarLog.map((l) => l.aktor_user_id).filter(Boolean))
      );
      if (userIds.length > 0) {
        const { data: users } = await supabaseAdmin
          .from("profil_pengguna")
          .select("user_id, email, nama_lengkap")
          .in("user_id", userIds);
        for (const u of users ?? []) {
          petaEmail.set(u.user_id, u.email || u.nama_lengkap || u.user_id);
        }
      }
    }
  } catch (err) {
    pesanError = err?.message?.startsWith("Konfigurasi Supabase")
      ? err.message
      : "Gagal terhubung ke layanan log aktivitas.";
  }

  const totalHalaman = Math.max(1, Math.ceil(totalLog / perHalaman));

  return (
    <div className="flex flex-col gap-6 py-8">
      <NavAdmin />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Log Aktivitas Sistem</h1>
          <p className="mt-1 text-sm text-teks-lembut">
            Audit 50 catatan aktivitas terbaru (perubahan barang, kuota/slot, status tayang, PO, pelunasan COD, dan akun).
          </p>
        </div>

        <form action="/admin/log" method="get" className="flex flex-wrap items-end gap-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="filter-aksi" className="text-xs font-semibold text-teks-lembut">
              Filter aksi
            </label>
            <select
              id="filter-aksi"
              name="aksi"
              defaultValue={aksiFilter}
              className="h-10 rounded-lg border border-garis bg-latar px-3 text-sm text-teks"
            >
              <option value="">Semua aksi</option>
              {daftarAksiUnik.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
          <Tombol type="submit">Terapkan</Tombol>
        </form>
      </div>

      {pesanError ? (
        <p role="alert" className="rounded-lg border border-bahaya bg-permukaan px-4 py-3 text-sm text-bahaya">
          {pesanError}
        </p>
      ) : daftarLog.length === 0 ? (
        <p className="rounded-xl border border-garis bg-permukaan p-5 text-sm text-teks-lembut">
          Belum ada catatan log aktivitas{aksiFilter ? ` untuk aksi "${aksiFilter}"` : ""}.
        </p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-garis">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="bg-permukaan text-teks-lembut">
                <tr>
                  <th className="px-4 py-3 font-semibold">Waktu</th>
                  <th className="px-4 py-3 font-semibold">Aktor</th>
                  <th className="px-4 py-3 font-semibold">Aksi</th>
                  <th className="px-4 py-3 font-semibold">Target</th>
                  <th className="px-4 py-3 font-semibold">Catatan</th>
                </tr>
              </thead>
              <tbody>
                {daftarLog.map((log) => (
                  <tr key={log.id} className="border-t border-garis align-top text-xs">
                    <td className="whitespace-nowrap px-4 py-3 text-teks-lembut">
                      {new Date(log.created_at).toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-teks">
                        {log.aktor_user_id
                          ? petaEmail.get(log.aktor_user_id) || log.aktor_user_id.slice(0, 8)
                          : "Sistem"}
                      </span>
                      {log.aktor_role && (
                        <span className="ml-1 rounded border border-garis px-1.5 py-0.5 text-[11px] uppercase">
                          {log.aktor_role}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold text-utama">{log.aksi}</td>
                    <td className="px-4 py-3 text-teks-lembut">
                      {log.target_tabel || "-"}
                      {log.target_id ? ` #${log.target_id}` : ""}
                    </td>
                    <td className="px-4 py-3 text-teks">{log.catatan || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginasi
            actionPath="/admin/log"
            halaman={Math.min(halamanReq, totalHalaman)}
            totalHalaman={totalHalaman}
            params={{ aksi: aksiFilter }}
          />
        </>
      )}
    </div>
  );
}

import Link from "next/link";
import KontrolStatusTayang from "@/components/KontrolStatusTayang";
import TombolHapus from "@/components/TombolHapus";
import { formatRupiah } from "@/lib/format";
import { hitungRingkasanKuota } from "@/lib/produk";

const LABEL_STATUS = {
  menunggu_izin: { teks: "Menunggu izin", kelas: "bg-harga-latar text-harga" },
  aktif: { teks: "Aktif", kelas: "bg-permukaan text-utama border border-utama" },
  nonaktif: { teks: "Nonaktif", kelas: "bg-permukaan text-teks-lembut border border-garis" },
  kuota_tercapai: { teks: "Kuota 100%", kelas: "bg-utama text-white" },
};

export default function TabelKelolaProduk({
  daftarProduk = [],
  mode = "supplier",
  jumlahPoPerProduk = {},
  pesanError = null,
}) {
  if (pesanError) {
    return (
      <p
        role="alert"
        className="max-w-prose rounded-lg border border-bahaya bg-permukaan px-4 py-3 text-sm text-bahaya"
      >
        {pesanError}
      </p>
    );
  }

  if (daftarProduk.length === 0) {
    return (
      <div className="rounded-2xl border border-garis bg-permukaan px-5 py-8 text-sm text-teks-lembut">
        Belum ada barang
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-garis">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-permukaan text-teks-lembut">
          <tr>
            <th className="px-4 py-3 font-semibold">Barang</th>
            <th className="px-4 py-3 font-semibold">Kategori &amp; Satuan</th>
            <th className="px-4 py-3 font-semibold">Harga Grosir / Normal</th>
            <th className="px-4 py-3 font-semibold">Kuota 100%</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            {mode === "admin" && <th className="px-4 py-3 font-semibold">Jumlah PO</th>}
            <th className="px-4 py-3 text-right font-semibold">
              <span className="sr-only">Aksi</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {daftarProduk.map((produk) => {
            const { target, terkumpul, sisaSlot, persen, hargaNormal, hargaGrosir, satuan } =
              hitungRingkasanKuota(produk);
            const infoStatus = LABEL_STATUS[produk.status_tayang] ?? {
              teks: produk.status_tayang || "menunggu_izin",
              kelas: "bg-permukaan text-teks-lembut border border-garis",
            };
            const jumlahPo = jumlahPoPerProduk[produk.id] ?? 0;

            return (
              <tr key={produk.id} className="border-t border-garis align-top">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={produk.foto_url || "/produk/kopi.svg"}
                      alt={produk.nama}
                      className="h-11 w-11 shrink-0 rounded-md bg-permukaan object-cover"
                    />
                    <span className="font-semibold text-teks">{produk.nama}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-teks-lembut">
                  <p className="font-medium text-teks">{produk.kategori || "-"}</p>
                  <p className="text-xs">per {satuan}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="font-bold text-harga">{formatRupiah(hargaGrosir)}</p>
                  {hargaNormal > hargaGrosir && (
                    <p className="text-xs text-teks-lembut line-through">
                      {formatRupiah(hargaNormal)}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex min-w-[140px] flex-col gap-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-utama">
                        {terkumpul}/{target} ({persen}%)
                      </span>
                      <span className="text-teks-lembut">Sisa {sisaSlot}</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-permukaan">
                      <div
                        className="h-full rounded-full bg-utama"
                        style={{ width: `${persen}%` }}
                      />
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${infoStatus.kelas}`}
                  >
                    {infoStatus.teks}
                  </span>
                </td>
                {mode === "admin" && (
                  <>
                    <td className="px-4 py-3 font-semibold text-teks">{jumlahPo} PO</td>
                    <td className="px-4 py-3">
                      <KontrolStatusTayang produk={produk} />
                    </td>
                  </>
                )}
                {mode === "supplier" && (
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-start justify-end gap-2">
                      <Link
                        href={`/supplier/produk/${produk.id}/ubah`}
                        className="inline-flex items-center justify-center rounded-lg border border-garis bg-latar px-3 py-1.5 text-xs font-semibold text-teks hover:border-utama hover:text-utama"
                      >
                        Ubah
                      </Link>
                      <TombolHapus produk={produk} />
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

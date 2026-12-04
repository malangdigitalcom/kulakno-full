import { hitungKuota } from "@/lib/kuota";

function apakahProdukBaru(createdAt) {
  if (!createdAt) return false;
  const waktu = new Date(createdAt).getTime();
  if (Number.isNaN(waktu)) return false;
  const tujuhHariMs = 7 * 24 * 60 * 60 * 1000;
  return Date.now() - waktu <= tujuhHariMs;
}

export default function BadgeKuota({ produk, terlaris = false, maks = 2 }) {
  const { status } = hitungKuota(produk);
  const kandidat = [];

  if (status === "kuota_penuh") {
    kandidat.push({
      kunci: "kuota-100",
      teks: "Kuota 100%",
      kelas: "bg-utama text-white",
    });
  } else if (status === "hampir_penuh") {
    kandidat.push({
      kunci: "hampir-penuh",
      teks: "Hampir Penuh",
      kelas: "bg-harga-latar text-harga border border-harga/30",
    });
  }

  if (terlaris) {
    kandidat.push({
      kunci: "terlaris",
      teks: "Terlaris",
      kelas: "bg-teks text-latar",
    });
  }

  if (apakahProdukBaru(produk?.created_at)) {
    kandidat.push({
      kunci: "baru",
      teks: "Baru",
      kelas: "border border-utama bg-permukaan text-utama",
    });
  }

  const tampil = kandidat.slice(0, maks);
  if (tampil.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {tampil.map((badge) => (
        <span
          key={badge.kunci}
          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold leading-tight ${badge.kelas}`}
        >
          {badge.teks}
        </span>
      ))}
    </div>
  );
}

import Link from "next/link";
import { formatRupiah } from "@/lib/format";
import { ambilPengaturan } from "@/lib/pengaturan";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const pengaturan = await ambilPengaturan();
  return {
    title: `Tentang ${pengaturan.nama} — SOP Group-Buying, DP + COD & Kontak`,
    description: `Pelajari mekanisme group-buying kuota 100%, simulasi DP, pelunasan COD, alur PO terpusat, dan kontak resmi ${pengaturan.nama}.`,
  };
}

export default async function HalamanTentang() {
  const pengaturan = await ambilPengaturan();
  const nomorWa = String(pengaturan.no_wa).replace(/\D/g, "");

  return (
    <div className="flex flex-col gap-8 py-8 md:py-12">
      <section className="flex flex-col gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Tentang {pengaturan.nama}
        </h1>
        <p className="max-w-prose leading-relaxed text-teks-lembut">
          {pengaturan.nama} adalah platform <em>group-buying</em> bahan baku dan kemasan kuliner untuk pelaku UMKM di Malang dan sekitarnya (kafe, warung kopi, rumah makan, dan katering). Dengan membeli bersama UMKM lain, usaha skala kecil tetap mendapatkan harga grosir tanpa harus menimbun stok besar sendirian.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-3 rounded-2xl border border-garis bg-permukaan p-5">
          <h2 className="text-lg font-bold">Cara Kerja Harga Grosir Kuota 100%</h2>
          <p className="text-sm leading-relaxed text-teks-lembut">
            Setiap barang memiliki target kuota kolektif (misalnya 40 karung). UMKM dapat memesan mulai dari 1 slot saja. Ketika akumulasi pesanan seluruh UMKM mencapai <strong>100%</strong>, seluruh pemesan berhak mendapatkan harga grosir dan PO diteruskan untuk diproses.
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-garis bg-permukaan p-5">
          <h2 className="text-lg font-bold">Contoh Hitung Skema DP + COD</h2>
          <p className="text-sm leading-relaxed text-teks-lembut">
            Misalnya UMKM memesan 2 karung gula pasir dengan harga grosir{" "}
            <strong>{formatRupiah(765000)}/karung</strong> (total{" "}
            <strong>{formatRupiah(1530000)}</strong>) dan ketentuan DP 30%:
          </p>
          <ul className="list-disc pl-5 text-sm text-teks-lembut">
            <li>
              <strong>Simulasi DP saat checkout (30%):</strong>{" "}
              <span className="font-semibold text-utama">{formatRupiah(459000)}</span> untuk mengunci 2 slot kuota.
            </li>
            <li>
              <strong>Sisa COD saat serah terima:</strong>{" "}
              <span className="font-semibold text-harga">{formatRupiah(1071000)}</span> dibayar di tempat saat barang diterima.
            </li>
          </ul>
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-garis bg-latar p-5">
        <h2 className="text-lg font-bold">Alur PO &amp; Aturan Transaksi Resmi</h2>
        <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-teks-lembut">
          <li>Pilih bahan baku/kemasan di katalog dan masukkan jumlah slot ke keranjang.</li>
          <li>Lakukan <strong>Checkout</strong> beserta data usaha &amp; pembuatan/pengaitan akun UMKM untuk mengunci slot via simulasi DP.</li>
          <li>Pantau progres kuota menuju <strong>100%</strong> di Dashboard UMKM.</li>
          <li>Saat kuota 100% tercapai, Admin Kulakno memproses PO kolektif hingga status <strong>siap serah terima</strong>.</li>
          <li>Pelunasan sisa <strong>COD</strong> dilakukan saat serah terima barang dan dicatat resmi oleh Admin Kulakno.</li>
        </ol>
        <p className="mt-2 rounded-lg border border-garis bg-permukaan px-4 py-3 text-sm text-teks">
          Seluruh komunikasi, konfirmasi PO, distribusi, dan komplain dilakukan secara terpusat melalui <strong>Admin {pengaturan.nama}</strong>. Semua barang disalurkan atas nama <strong>{pengaturan.nama}</strong> demi menjaga transparansi harga grosir dan keamanan transaksi bersama.
        </p>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-garis bg-permukaan p-5">
        <h2 className="text-lg font-bold">Area Layanan, Jam Operasional &amp; Kontak Resmi</h2>
        <div className="grid gap-3 text-sm text-teks-lembut sm:grid-cols-2">
          <div>
            <p className="font-semibold text-teks">Area &amp; Alamat Operasional</p>
            <p>{pengaturan.alamat}</p>
          </div>
          <div>
            <p className="font-semibold text-teks">Jam Operasional</p>
            <p>{pengaturan.jam_operasional}</p>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap gap-3">
          <a
            href={`https://wa.me/${nomorWa}?text=${encodeURIComponent(`Halo Admin ${pengaturan.nama}, saya ingin bertanya mengenai kuota group-buying.`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-lg bg-utama px-4 py-2.5 text-sm font-semibold text-white hover:bg-utama-gelap"
          >
            Hubungi Admin via WhatsApp
          </a>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-lg border border-garis bg-latar px-4 py-2.5 text-sm font-semibold text-teks hover:border-utama hover:text-utama"
          >
            Lihat Katalog &amp; Kuota
          </Link>
        </div>
      </section>
    </div>
  );
}

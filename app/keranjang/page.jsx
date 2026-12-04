import KeranjangClient from "@/app/keranjang/KeranjangClient";

export default function HalamanKeranjang() {
  return (
    <div className="flex flex-col gap-6 py-8">
      <div>
        <h1 className="text-2xl font-extrabold">Keranjang Group-Buying</h1>
        <p className="mt-1 text-sm text-teks-lembut">
          Harga grosir, sisa slot, nominal DP, dan sisa COD selalu dihitung ulang dari database server.
        </p>
      </div>
      <KeranjangClient />
    </div>
  );
}

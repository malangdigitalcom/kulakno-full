import FormCheckout from "@/app/checkout/FormCheckout";
import { ambilSesiPengguna } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanCheckout() {
  let profilUmkm = null;
  let sudahLoginUmkm = false;

  try {
    const sesi = await ambilSesiPengguna();
    if (sesi?.user && sesi?.profil?.role === "umkm" && sesi?.profil?.aktif) {
      sudahLoginUmkm = true;
      const { data } = await sesi.supabase
        .from("profil_umkm")
        .select("nama_usaha, jenis_usaha, no_wa, alamat_pengiriman")
        .eq("user_id", sesi.user.id)
        .maybeSingle();
      profilUmkm = data ?? null;
    }
  } catch {
    sudahLoginUmkm = false;
  }

  return (
    <div className="flex flex-col gap-6 py-8">
      <div>
        <h1 className="text-2xl font-extrabold">Checkout &amp; Simulasi DP</h1>
        <p className="mt-1 text-sm text-teks-lembut">
          Simulasi pembayaran DP mengunci slot kuota 100% di server; sisa tagihan dibayar COD saat serah terima barang.
        </p>
      </div>
      <FormCheckout profilUmkm={profilUmkm} sudahLoginUmkm={sudahLoginUmkm} />
    </div>
  );
}

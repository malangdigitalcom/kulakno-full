export default function LoadingDetailProduk() {
  return (
    <div className="grid gap-8 py-8 md:grid-cols-2 md:py-12" aria-busy="true" aria-label="Memuat detail produk">
      <div className="aspect-square w-full animate-pulse rounded-2xl border border-garis bg-permukaan" />
      <div className="flex flex-col gap-4">
        <div className="h-4 w-32 animate-pulse rounded bg-permukaan" />
        <div className="h-8 w-4/5 animate-pulse rounded bg-permukaan" />
        <div className="h-9 w-40 animate-pulse rounded bg-permukaan" />
        <div className="h-24 w-full animate-pulse rounded-xl border border-garis bg-permukaan" />
        <div className="h-20 w-full animate-pulse rounded bg-permukaan" />
      </div>
    </div>
  );
}

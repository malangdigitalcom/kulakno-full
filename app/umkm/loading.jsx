export default function LoadingUmkm() {
  return (
    <div className="flex flex-col gap-6 py-8" aria-busy="true" aria-label="Memuat dashboard UMKM">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-permukaan" />
      <div className="h-40 w-full animate-pulse rounded-2xl border border-garis bg-permukaan" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="h-64 animate-pulse rounded-2xl border border-garis bg-permukaan" />
        ))}
      </div>
    </div>
  );
}

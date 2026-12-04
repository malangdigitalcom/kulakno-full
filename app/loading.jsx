export default function LoadingKatalog() {
  return (
    <div className="flex flex-col gap-6 py-10" aria-busy="true" aria-label="Memuat katalog">
      <div className="h-10 w-56 animate-pulse rounded-lg bg-permukaan" />
      <div className="h-5 w-96 max-w-full animate-pulse rounded-lg bg-permukaan" />
      <div className="h-20 w-full animate-pulse rounded-xl border border-garis bg-permukaan" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="flex flex-col gap-3 overflow-hidden rounded-2xl border border-garis bg-latar p-3"
          >
            <div className="aspect-square w-full animate-pulse rounded-xl bg-permukaan" />
            <div className="h-4 w-24 animate-pulse rounded bg-permukaan" />
            <div className="h-5 w-3/4 animate-pulse rounded bg-permukaan" />
            <div className="h-3 w-full animate-pulse rounded-full bg-permukaan" />
          </div>
        ))}
      </div>
    </div>
  );
}

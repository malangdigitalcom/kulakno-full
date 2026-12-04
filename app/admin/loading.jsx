export default function LoadingAdmin() {
  return (
    <div className="flex flex-col gap-6 py-8" aria-busy="true" aria-label="Memuat panel admin">
      <div className="h-8 w-64 animate-pulse rounded-lg bg-permukaan" />
      <div className="h-64 w-full animate-pulse rounded-2xl border border-garis bg-permukaan" />
    </div>
  );
}

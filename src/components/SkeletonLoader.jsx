export function SkeletonLoader({ rows = 4, layout = 'desktop' }) {
  if (layout === 'mobile') {
    return (
      <div className="mx-auto max-w-md space-y-4 p-4" aria-busy="true" aria-label="Loading cases">
        <div className="h-14 animate-pulse rounded-2xl bg-white/10" />
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-32 animate-pulse rounded-[20px] border border-white/10 bg-white/8" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-[20px] border border-white/10 bg-white/8" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="h-72 animate-pulse rounded-[20px] border border-white/10 bg-white/8 lg:col-span-2" />
        <div className="h-72 animate-pulse rounded-[20px] border border-white/10 bg-white/8" />
      </div>
    </div>
  );
}

export function AnimeCardSkeleton() {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="aspect-[2/3] w-full rounded-2xl skeleton-shimmer" />
      <div className="h-4 w-4/5 rounded-md skeleton-shimmer" />
      <div className="h-3 w-1/2 rounded-md skeleton-shimmer" />
    </div>
  );
}

export function ShelfSkeleton({ count = 7 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <AnimeCardSkeleton key={i} />
      ))}
    </div>
  );
}

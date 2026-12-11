import { Skeleton } from '@/shared/ui/skeleton'

/** Mirrors NftCard's box model so swapping skeleton → card causes no layout shift. */
export function NftCardSkeleton() {
  return (
    <div
      className="flex flex-col gap-3 rounded-xl bg-gradient-card p-3 shadow-card"
      data-testid="nft-card-skeleton"
    >
      <Skeleton className="aspect-square w-full rounded-image" />
      <div className="flex flex-col gap-2 px-1 pb-1">
        <Skeleton className="h-5 w-3/4" />
        <div className="flex items-center gap-2">
          <Skeleton className="size-6 rounded-full" />
          <Skeleton className="h-5 w-1/2" />
        </div>
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
      </div>
    </div>
  )
}

import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { catalogQueries } from '@/modules/catalog'
import { EthAmount } from '@/shared/kernel'
import { cn } from '@/shared/lib/utils'
import { Skeleton } from '@/shared/ui/skeleton'

/** Ranks 1–3 are the hero slides; rank 4 is this card. */
const FEATURED_INDEX = 3

/**
 * "NFT em destaque / Oferta limitada". Reads the highlights cache, so
 * `nft.updated` reaches it with no code of its own. With fewer than four
 * highlights, or on error, it disappears without leaving a gap.
 */
export function FeaturedNftCard({ className }: { className?: string }) {
  const { data, isPending, isError } = useQuery(catalogQueries.highlights())

  if (isPending) return <FeaturedNftCardSkeleton className={className} />
  const nft = isError ? undefined : data?.[FEATURED_INDEX]
  if (!nft) return null

  const soldOut = nft.available === 0

  return (
    <section
      aria-labelledby="featured-nft-title"
      data-testid="featured-nft"
      data-nft-id={nft.id}
      className={cn(
        'group relative overflow-hidden rounded-xl bg-card shadow-card focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring',
        className,
      )}
    >
      <header className="flex flex-col items-center gap-1 bg-surface-dark px-4 py-4 text-center">
        <h3 id="featured-nft-title" className="text-lg font-bold text-accent-text">
          NFT EM DESTAQUE
        </h3>
        <p
          className={cn('text-sm font-bold', soldOut ? 'text-coral' : 'text-foreground')}
          data-testid="featured-nft-badge"
        >
          {soldOut ? 'ESGOTADO' : 'OFERTA LIMITADA'}
        </p>
      </header>
      <div className="flex flex-col gap-3 p-3">
        <div className="aspect-square overflow-hidden rounded-image">
          <img
            src={nft.image.src}
            alt={nft.image.alt}
            width={nft.image.width}
            height={nft.image.height}
            loading="lazy"
            decoding="async"
            className={cn(
              'size-full object-cover transition-transform duration-300 group-hover:scale-105',
              soldOut && 'opacity-60',
            )}
          />
        </div>
        <div className="flex flex-col gap-1 px-1 pb-1">
          <h4 className="text-base font-bold text-accent-text">
            <Link
              to="/nfts/$nftId"
              params={{ nftId: nft.id }}
              className="outline-none after:absolute after:inset-0 after:content-['']"
            >
              {nft.name}
            </Link>
          </h4>
          <p className="text-sm text-muted-foreground">
            Preço a partir de{' '}
            <span className="font-bold text-foreground" data-testid="featured-nft-price">
              {EthAmount.format(nft.priceFrom)} ETH
            </span>
          </p>
        </div>
      </div>
    </section>
  )
}

/** Same box as the card, so swapping skeleton → card causes no layout shift. */
function FeaturedNftCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-busy="true"
      data-testid="featured-nft-skeleton"
      className={cn('overflow-hidden rounded-xl bg-card shadow-card', className)}
    >
      <div className="flex flex-col items-center gap-1 bg-surface-dark px-4 py-4">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-5 w-28" />
      </div>
      <div className="flex flex-col gap-3 p-3">
        <Skeleton className="aspect-square w-full rounded-image" />
        <div className="flex flex-col gap-1 px-1 pb-1">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-5 w-1/2" />
        </div>
      </div>
    </div>
  )
}

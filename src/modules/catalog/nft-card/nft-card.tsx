import { Link } from '@tanstack/react-router'
import type { NftSummary } from '@/contracts/catalog'
import { cn } from '@/shared/lib/utils'
import { EthAmount } from '@/shared/kernel'

/**
 * Catalog card, reused by the highlights and the catalog grid. The whole card
 * is one link (one tab stop); availability is conveyed by text, not color only.
 */
export function NftCard({ nft, priority = false }: { nft: NftSummary; priority?: boolean }) {
  const soldOut = nft.available === 0
  const hasRange = nft.priceTo !== nft.priceFrom

  return (
    <article
      className="group relative flex flex-col gap-3 rounded-xl bg-gradient-card p-3 shadow-card focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring"
      data-testid="nft-card"
      data-nft-id={nft.id}
    >
      <div className="relative aspect-square overflow-hidden rounded-image">
        <img
          src={nft.image.src}
          alt={nft.image.alt}
          width={nft.image.width}
          height={nft.image.height}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          className={cn(
            'size-full object-cover transition-transform duration-300 group-hover:scale-105',
            soldOut && 'opacity-60',
          )}
        />
        {soldOut && (
          <span
            className="absolute top-3 left-3 rounded-full bg-background/90 px-3 py-1 text-xs font-bold text-coral"
            data-testid="nft-availability"
          >
            Esgotado
          </span>
        )}
      </div>

      <div className="flex flex-col gap-2 px-1 pb-1">
        <h3 className="text-base leading-tight font-bold text-accent-text">
          <Link
            to="/nfts/$nftId"
            params={{ nftId: nft.id }}
            className="outline-none after:absolute after:inset-0 after:content-['']"
          >
            {nft.name}
          </Link>
        </h3>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <img
            src={nft.creator.avatar.src}
            alt=""
            width={24}
            height={24}
            loading="lazy"
            className="size-6 rounded-full"
          />
          {nft.creator.name}
        </p>
        <dl className="flex flex-col gap-0.5">
          <dt className="text-xs font-bold text-accent-text">Preço a partir de</dt>
          <dd className="flex flex-wrap items-baseline gap-x-2 text-sm font-bold">
            <span data-testid="nft-price">{EthAmount.format(nft.priceFrom)} ETH</span>
            {hasRange && (
              <span className="font-normal text-muted-foreground" data-testid="nft-price-to">
                <span className="sr-only">até </span>
                {EthAmount.format(nft.priceTo)} ETH
              </span>
            )}
          </dd>
        </dl>
        {!soldOut && (
          <p className="text-xs text-muted-foreground" data-testid="nft-availability">
            {nft.available} {nft.available === 1 ? 'disponível' : 'disponíveis'}
          </p>
        )}
      </div>
    </article>
  )
}

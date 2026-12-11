import { useRef } from 'react'
import { Link } from '@tanstack/react-router'
import { Pause, Play } from 'lucide-react'
import type { NftSummary } from '@/modules/catalog'
import { cn } from '@/shared/lib/utils'
import { EthAmount } from '@/shared/kernel'
import { Skeleton } from '@/shared/ui/skeleton'
import { nextIndex, prevIndex } from './hero-carousel'

type RegionProps = {
  onMouseEnter: () => void
  onMouseLeave: () => void
  onFocus: () => void
  onBlur: (event: React.FocusEvent<HTMLElement>) => void
}

/** Same box as the slides, so loading, empty and error states never shift the layout. */
const IMAGE_BOX = 'relative aspect-square w-full overflow-hidden rounded-image'

export function HeroImageSkeleton() {
  return (
    <div className={IMAGE_BOX} aria-busy="true" data-testid="hero-skeleton">
      <Skeleton className="size-full rounded-image" />
    </div>
  )
}

/** Decorative stand-in when there is nothing to show (empty catalog or failed request). */
export function HeroImagePlaceholder() {
  return (
    <div
      className={cn(IMAGE_BOX, 'bg-linear-to-br from-primary/30 to-card')}
      aria-hidden="true"
      data-testid="hero-placeholder"
    />
  )
}

export function HeroSlides({
  slides,
  index,
  autoplay,
  regionProps,
}: {
  slides: Array<NftSummary>
  index: number
  autoplay: boolean
  regionProps: RegionProps
}) {
  const upcoming = slides.length > 1 ? slides[(index + 1) % slides.length] : undefined

  return (
    <div className="relative" {...regionProps}>
      {/* Rotating on its own must not talk over the screen reader. */}
      <div className={IMAGE_BOX} aria-live={autoplay ? 'off' : 'polite'} data-testid="hero-slides">
        {slides.map((nft, position) => {
          const active = position === index
          return (
            <div
              key={nft.id}
              id={`hero-slide-${position}`}
              role="tabpanel"
              aria-labelledby={`hero-tab-${position}`}
              inert={!active}
              data-active={active}
              data-testid="hero-slide"
              data-nft-id={nft.id}
              className={cn(
                'absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none',
                active ? 'opacity-100' : 'pointer-events-none opacity-0',
              )}
            >
              <Link
                to="/nfts/$nftId"
                params={{ nftId: nft.id }}
                className="block size-full rounded-image outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
              >
                <img
                  src={nft.image.src}
                  alt={nft.image.alt}
                  width={nft.image.width}
                  height={nft.image.height}
                  loading={position === 0 ? 'eager' : 'lazy'}
                  fetchPriority={position === 0 ? 'high' : 'auto'}
                  decoding="async"
                  className="size-full object-cover"
                />
                <span className="sr-only" data-testid="hero-slide-caption">
                  {nft.name}. Preço a partir de{' '}
                  <span data-testid="hero-price">{EthAmount.format(nft.priceFrom)}</span> ETH
                </span>
              </Link>
            </div>
          )
        })}
      </div>

      {/* Mobile only: the next highlight peeking in. Decoration of the same carousel. */}
      {upcoming ? (
        <img
          src={upcoming.image.src}
          alt=""
          aria-hidden="true"
          width={upcoming.image.width}
          height={upcoming.image.height}
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute bottom-2 left-2 size-[38%] rounded-xl object-cover shadow-card md:hidden"
        />
      ) : null}
    </div>
  )
}

export function HeroDots({
  count,
  index,
  onSelect,
  showPause,
  paused,
  onTogglePause,
  regionProps,
}: {
  count: number
  index: number
  onSelect: (index: number) => void
  showPause: boolean
  paused: boolean
  onTogglePause: () => void
  regionProps: RegionProps
}) {
  const tabs = useRef<Array<HTMLButtonElement | null>>([])

  function move(target: number) {
    onSelect(target)
    tabs.current[target]?.focus()
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      move(nextIndex(index, count))
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      move(prevIndex(index, count))
    }
  }

  return (
    <div className="flex items-center justify-center gap-3" {...regionProps}>
      <div role="tablist" aria-label="Destaques" className="flex items-center">
        {Array.from({ length: count }, (_, position) => {
          const selected = position === index
          return (
            <button
              key={position}
              ref={(element) => {
                tabs.current[position] = element
              }}
              id={`hero-tab-${position}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`hero-slide-${position}`}
              aria-label={`Destaque ${position + 1} de ${count}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onSelect(position)}
              onKeyDown={onKeyDown}
              className="group flex size-6 items-center justify-center rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              <span
                aria-hidden="true"
                className={cn(
                  'size-2 rounded-full bg-primary transition-opacity',
                  selected ? 'opacity-100' : 'opacity-40 group-hover:opacity-70',
                )}
              />
            </button>
          )
        })}
      </div>

      {showPause ? (
        <button
          type="button"
          onClick={onTogglePause}
          aria-label={paused ? 'Retomar rotação dos destaques' : 'Pausar rotação dos destaques'}
          className="flex size-6 items-center justify-center rounded-full text-primary outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          {paused ? (
            <Play aria-hidden="true" className="size-3.5" />
          ) : (
            <Pause aria-hidden="true" className="size-3.5" />
          )}
        </button>
      ) : null}
    </div>
  )
}

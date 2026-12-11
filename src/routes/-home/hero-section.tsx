import { useQuery } from '@tanstack/react-query'
import { ArrowRight } from 'lucide-react'
import { catalogQueries } from '@/modules/catalog'
import { cn } from '@/shared/lib/utils'
import { HeroDots, HeroImagePlaceholder, HeroImageSkeleton, HeroSlides } from './hero-slides'
import { useHeroCarousel } from './use-hero-carousel'

const HERO_SLIDES = 3

/** Moves the reader to the catalog: scrolls to it and hands focus to its title. */
function goToCatalog(event: React.MouseEvent<HTMLAnchorElement>) {
  const title = document.getElementById('catalog-title')
  if (!title) return
  event.preventDefault()
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById('catalogo')?.scrollIntoView({
    behavior: reduced ? 'auto' : 'smooth',
    block: 'start',
  })
  title.focus({ preventScroll: true })
}

export function HeroSection() {
  const { data, isPending, isError } = useQuery(catalogQueries.highlights())
  // Highlights ranked 1–3 are the slides; rank 4 belongs to the "NFT em destaque" card.
  const slides = isError || !data ? [] : data.slice(0, HERO_SLIDES)
  const carousel = useHeroCarousel(slides.length)
  const first = slides[0]

  return (
    <section aria-labelledby="hero-title" className="flex flex-col gap-4 md:gap-6">
      {/* Starts the LCP image download as soon as the highlight is known. */}
      {first ? <link rel="preload" as="image" href={first.image.src} fetchPriority="high" /> : null}

      <div
        className={cn(
          'grid grid-cols-[1fr_9rem] items-center gap-4',
          'max-md:rounded-[1.75rem] max-md:bg-linear-to-br max-md:from-primary/45 max-md:to-card max-md:p-4',
          'md:grid-cols-2 md:gap-12 md:py-6',
        )}
      >
        {/* Static shell: renders without waiting for any data (LCP). */}
        <div className="flex flex-col gap-3 md:gap-5">
          <p className="text-sm text-foreground">Bem-vindo à Kurio</p>
          <h1
            id="hero-title"
            className="text-xl leading-snug font-bold text-foreground md:max-w-[32rem] md:text-[2.69rem] md:leading-[1.63]"
          >
            <span className="md:hidden">SEJA DONO DA CULTURA DIGITAL</span>
            <span className="hidden md:inline">SEJA DONO DO FUTURO DA ARTE DIGITAL</span>
          </h1>
          <p className="text-xs text-muted-foreground md:max-w-lg md:text-sm md:leading-6">
            <span className="md:hidden">
              Descubra NFTs selecionados de criadores do mundo todo.
            </span>
            <span className="hidden md:inline">
              Descubra NFTs selecionados de criadores emergentes e consagrados. Colecione arte
              digital rara, apoie artistas e tenha uma parte da cultura da internet.
            </span>
          </p>
          <a
            href="#catalogo"
            onClick={goToCatalog}
            className={cn(
              'inline-flex w-fit items-center gap-2 text-xs font-medium text-accent-text outline-none focus-visible:ring-[3px] focus-visible:ring-ring',
              'md:h-10 md:rounded-md md:bg-primary md:px-6 md:text-sm md:font-bold md:text-primary-foreground',
            )}
          >
            EXPLORAR
            <ArrowRight aria-hidden="true" className="size-4 md:hidden" />
          </a>
        </div>

        <div className="md:w-full md:max-w-md md:justify-self-end" aria-busy={isPending}>
          {isPending ? (
            <HeroImageSkeleton />
          ) : slides.length === 0 ? (
            <HeroImagePlaceholder />
          ) : (
            <HeroSlides
              slides={slides}
              index={carousel.index}
              autoplay={carousel.autoplay}
              regionProps={carousel.regionProps}
            />
          )}
        </div>
      </div>

      {slides.length > 1 ? (
        <HeroDots
          count={slides.length}
          index={carousel.index}
          onSelect={carousel.goTo}
          showPause={!carousel.reducedMotion}
          paused={carousel.userPaused}
          onTogglePause={carousel.toggleUserPaused}
          regionProps={carousel.regionProps}
        />
      ) : null}
    </section>
  )
}

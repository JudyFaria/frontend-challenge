import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { Reveal } from './reveal'

/** Editorial copy and art (not domain data). Placeholder art until the Figma export. */
const BANNERS = [
  {
    id: 'genesis',
    title: 'Lançamentos gênesis de edição limitada',
    text: 'Seja o primeiro a colecionar as obras que acabaram de chegar ao marketplace.',
    image: '/images/nfts/nft-05.svg',
  },
  {
    id: 'digital-art',
    title: 'Arte digital selecionada e muito mais',
    text: 'Explore a curadoria de arte digital dos criadores que mais se destacam.',
    image: '/images/nfts/nft-09.svg',
  },
] as const

function BannerCta({ id }: { id: (typeof BANNERS)[number]['id'] }) {
  const className =
    'inline-flex h-10 w-fit items-center gap-2 rounded-md bg-primary px-6 text-sm font-bold text-primary-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50'
  const content = (
    <>
      Explorar <ArrowRight aria-hidden="true" className="size-4" />
    </>
  )
  return id === 'genesis' ? (
    <Link to="/" search={{ sort: 'newest' }} hash="catalogo" className={className}>
      {content}
    </Link>
  ) : (
    <Link to="/" search={{ category: ['digital-art'] }} hash="catalogo" className={className}>
      {content}
    </Link>
  )
}

export function PromoBanners() {
  return (
    <Reveal>
      <ul className="grid gap-6 md:grid-cols-2" data-testid="promo-banners">
        {BANNERS.map((banner) => (
          <li
            key={banner.id}
            className="grid grid-cols-[7rem_1fr] items-center gap-4 rounded-xl bg-card p-4 shadow-card sm:grid-cols-[10rem_1fr] sm:gap-6 sm:p-5"
          >
            <img
              src={banner.image}
              alt=""
              width={320}
              height={320}
              loading="lazy"
              decoding="async"
              className="aspect-square w-full rounded-image object-cover"
            />
            <div className="flex flex-col items-end gap-3 text-right">
              <h3 className="text-lg font-bold text-accent-text sm:text-xl">{banner.title}</h3>
              <p className="text-sm text-muted-foreground">{banner.text}</p>
              <BannerCta id={banner.id} />
            </div>
          </li>
        ))}
      </ul>
    </Reveal>
  )
}

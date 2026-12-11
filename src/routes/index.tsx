import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import {
  CATALOG_SEARCH_DEFAULTS,
  catalogQueries,
  catalogSearchSchema,
  toCatalogListParams,
} from '@/modules/catalog'
import { BenefitsSection } from './-home/benefits-section'
import { CatalogSection } from './-home/catalog-section'
import { HeroSection } from './-home/hero-section'
import { JournalSection } from './-home/journal-section'
import { PromoBanners } from './-home/promo-banners'

export const Route = createFileRoute('/')({
  validateSearch: catalogSearchSchema,
  search: { middlewares: [stripSearchParams(CATALOG_SEARCH_DEFAULTS)] },
  loaderDeps: ({ search }) => toCatalogListParams(search),
  // Start fetching before the component mounts; the component renders
  // skeletons instead of blocking navigation, so filters feel instant.
  loader: ({ context: { queryClient }, deps }) => {
    void queryClient.prefetchQuery(catalogQueries.list(deps))
    void queryClient.prefetchQuery(catalogQueries.highlights())
  },
  head: () => ({ meta: [{ title: 'Marketplace · NFT Marketplace' }] }),
  component: HomePage,
})

function HomePage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-16 px-4 py-10 sm:px-8 sm:py-16">
      <HeroSection />
      <CatalogSection />
      <PromoBanners />
      <JournalSection />
      <BenefitsSection />
    </div>
  )
}

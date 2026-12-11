import { useQuery } from '@tanstack/react-query'
import { Link, getRouteApi } from '@tanstack/react-router'
import { SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import {
  CATALOG_PAGE_SIZE,
  NftCard,
  NftCardSkeleton,
  catalogQueries,
  hasActiveFilters,
  toCatalogListParams,
} from '@/modules/catalog'
import { isApiError } from '@/shared/http'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/shared/ui/sheet'
import { FeaturedNftCard } from './featured-nft-card'
import { CatalogPagination } from './catalog-pagination'
import { CatalogSidebar } from './catalog-sidebar'
import { CatalogSearchField, CatalogSortSelect, CatalogTabs } from './catalog-toolbar'

const route = getRouteApi('/')

export function CatalogSection() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const query = useQuery(catalogQueries.list(toCatalogListParams(search)))
  const { data, isPending, isError, isPlaceholderData, isFetching, error, refetch } = query
  const [filtersOpen, setFiltersOpen] = useState(false)

  const clearFilters = () => navigate({ search: {} })
  const activeFilterCount =
    search.category.length +
    (search.priceMin || search.priceMax ? 1 : 0) +
    (search.available ? 1 : 0)

  return (
    <section id="catalogo" aria-labelledby="catalog-title" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2
          id="catalog-title"
          tabIndex={-1}
          className="text-2xl font-bold text-accent-text outline-none sm:text-3xl"
        >
          Explore o marketplace
        </h2>
        <p role="status" className="text-sm text-muted-foreground" data-testid="catalog-summary">
          {data && !isPending
            ? `${data.totalItems} ${data.totalItems === 1 ? 'resultado' : 'resultados'}`
            : 'Carregando resultados…'}
        </p>
      </div>

      <div className="flex gap-3">
        <CatalogSearchField className="flex-1" />
        <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              className="inline-flex h-[3.125rem] shrink-0 items-center gap-2 rounded-[var(--radius-input-mobile)] bg-gradient-filter px-4 font-semibold text-primary-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:hidden"
            >
              <SlidersHorizontal aria-hidden="true" className="size-5" />
              <span className="sr-only">
                Filtros{activeFilterCount > 0 ? `, ${activeFilterCount} ativos` : ''}
              </span>
              {activeFilterCount > 0 && <span aria-hidden="true">{activeFilterCount}</span>}
            </button>
          </SheetTrigger>
          <SheetContent aria-describedby="filters-description">
            <SheetTitle className="text-xl font-bold text-accent-text">Filtros</SheetTitle>
            <SheetDescription id="filters-description" className="sr-only">
              Filtre o catálogo por coleção, faixa de preço e rede.
            </SheetDescription>
            <CatalogSidebar facets={data?.facets} isLoading={isPending} />
            <div className="flex gap-3">
              {hasActiveFilters(search) && (
                <Button variant="outline" onClick={() => void clearFilters()}>
                  Limpar filtros
                </Button>
              )}
              <Button onClick={() => setFiltersOpen(false)}>Ver resultados</Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="grid gap-6 lg:grid-cols-[19.375rem_1fr] lg:grid-rows-[auto_1fr] lg:gap-x-7">
        <aside aria-label="Filtros" className="hidden lg:block">
          <CatalogSidebar facets={data?.facets} isLoading={isPending} />
        </aside>

        <div className="flex min-w-0 flex-col gap-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <CatalogTabs />
            <CatalogSortSelect />
          </div>

          {isError && data && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-card p-4"
            >
              <p>Não foi possível atualizar os resultados. Você vê a última página carregada.</p>
              <Button variant="outline" onClick={() => void refetch()}>
                Tentar novamente
              </Button>
            </div>
          )}

          {isPending ? (
            <ul aria-busy="true" aria-label="Carregando NFTs" className={gridClass}>
              {Array.from({ length: CATALOG_PAGE_SIZE }, (_, index) => (
                <li key={index}>
                  <NftCardSkeleton />
                </li>
              ))}
            </ul>
          ) : isError && !data ? (
            <div
              role="alert"
              className="flex flex-col items-center gap-4 rounded-xl bg-card px-6 py-16 text-center"
            >
              <h3 className="text-xl font-semibold">Não foi possível carregar o catálogo</h3>
              <p className="text-muted-foreground">
                {isApiError(error) && error.retryable
                  ? 'O marketplace está inacessível no momento.'
                  : 'Algo inesperado aconteceu.'}
              </p>
              <Button onClick={() => void refetch()}>Tentar novamente</Button>
            </div>
          ) : data.totalItems === 0 ? (
            <div
              className="flex flex-col items-center gap-4 rounded-xl bg-card px-6 py-16 text-center"
              data-testid="catalog-empty"
            >
              <h3 className="text-xl font-semibold">Nenhum NFT encontrado</h3>
              <p className="text-muted-foreground">
                {hasActiveFilters(search)
                  ? 'Tente remover alguns filtros.'
                  : 'O catálogo está vazio por enquanto.'}
              </p>
              {hasActiveFilters(search) && (
                <Button onClick={() => void clearFilters()}>Limpar filtros</Button>
              )}
            </div>
          ) : data.items.length === 0 ? (
            <div
              className="flex flex-col items-center gap-4 rounded-xl bg-card px-6 py-16 text-center"
              data-testid="catalog-page-missing"
            >
              <h3 className="text-xl font-semibold">Página inexistente</h3>
              <p className="text-muted-foreground">
                Há {data.totalPages} {data.totalPages === 1 ? 'página' : 'páginas'} para esta busca.
              </p>
              <Button asChild>
                <Link from="/" to="." search={(prev) => ({ ...prev, page: 1 })}>
                  Ir para a página 1
                </Link>
              </Button>
            </div>
          ) : (
            <>
              <ul
                aria-busy={isPlaceholderData && isFetching}
                className={cn(gridClass, isPlaceholderData && 'opacity-60 transition-opacity')}
                data-testid="catalog-grid"
              >
                {data.items.map((nft) => (
                  <li key={nft.id}>
                    <NftCard nft={nft} />
                  </li>
                ))}
              </ul>
              <CatalogPagination page={data.page} totalPages={data.totalPages} />
            </>
          )}
        </div>
        {/* After the grid on mobile; under the filters on desktop. */}
        <FeaturedNftCard className="lg:col-start-1 lg:row-start-2 lg:self-start" />
      </div>
    </section>
  )
}

// Mobile: 2 columns, the second one staggered down (design frame 14:5226).
const gridClass =
  'grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 max-md:[&>li:nth-child(even)]:mt-8'

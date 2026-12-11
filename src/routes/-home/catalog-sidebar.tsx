import { getRouteApi } from '@tanstack/react-router'
import { useId, useState } from 'react'
import {
  NFT_CATEGORIES,
  applyCatalogChange,
  toggleCategory,
  type CatalogFacets,
} from '@/modules/catalog'
import { EthAmount } from '@/shared/kernel'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { Slider } from '@/shared/ui/slider'
import { CATEGORY_LABEL } from './catalog-labels'
import { PRICE_STEPS, priceToStep, stepToPrice } from './price-range'

const route = getRouteApi('/')

const sectionTitle = 'text-lg font-bold text-accent-text'

/** Filters sidebar (desktop) and the content of the filters sheet (mobile). */
export function CatalogSidebar({
  facets,
  isLoading,
}: {
  facets: CatalogFacets | undefined
  isLoading: boolean
}) {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const availableId = useId()

  return (
    <div className="flex flex-col gap-8" data-testid="catalog-filters" aria-busy={isLoading}>
      <section aria-labelledby="filter-collections" className="flex flex-col gap-3">
        <h3 id="filter-collections" className={sectionTitle}>
          Coleções
        </h3>
        {facets ? (
          <ul className="flex flex-col gap-1">
            {NFT_CATEGORIES.map((category) => {
              const active = search.category.includes(category)
              const count = facets.categories[category] ?? 0
              return (
                <li key={category}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      void navigate({ search: (prev) => toggleCategory(prev, category) })
                    }
                    className={cn(
                      'flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors outline-none hover:bg-card focus-visible:ring-[3px] focus-visible:ring-ring/50',
                      active
                        ? 'bg-primary font-semibold text-primary-foreground hover:bg-primary'
                        : count === 0 && 'opacity-50',
                    )}
                  >
                    <span>{CATEGORY_LABEL[category]}</span>
                    <span>({count})</span>
                  </button>
                </li>
              )
            })}
          </ul>
        ) : (
          <SidebarSkeleton rows={NFT_CATEGORIES.length} />
        )}
        <div className="flex items-center gap-2 px-3 pt-2">
          <input
            id={availableId}
            type="checkbox"
            checked={search.available}
            onChange={(event) =>
              void navigate({
                search: (prev) => applyCatalogChange(prev, { available: event.target.checked }),
              })
            }
            className="size-4 accent-primary"
          />
          <label htmlFor={availableId} className="text-sm">
            Somente disponíveis
          </label>
        </div>
      </section>

      <section aria-labelledby="filter-price" className="flex flex-col gap-3">
        <h3 id="filter-price" className={sectionTitle}>
          Faixa de preço
        </h3>
        {facets ? <PriceRange bounds={facets.price} /> : <SidebarSkeleton rows={2} />}
      </section>

      <section aria-labelledby="filter-network" className="flex flex-col gap-3">
        <h3 id="filter-network" className={sectionTitle}>
          Rede
        </h3>
        <ul className="flex flex-col gap-2 text-sm">
          <li className="flex flex-col gap-0.5">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked disabled className="size-4 accent-primary" />
              Ethereum
            </label>
            <span className="pl-6 text-xs text-muted-foreground">
              Todas as obras são negociadas em ETH
            </span>
          </li>
          {['Polygon', 'Solana'].map((network) => (
            <li key={network} className="flex flex-col gap-0.5 opacity-70">
              <label className="flex items-center gap-2">
                <input type="checkbox" disabled className="size-4 accent-primary" />
                {network}
              </label>
              <span className="pl-6 text-xs text-muted-foreground">Em breve</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function SidebarSkeleton({ rows }: { rows: number }) {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-9 w-full" />
      ))}
    </div>
  )
}

function PriceRange({ bounds }: { bounds: CatalogFacets['price'] }) {
  const search = useSearchPrice()
  const navigate = route.useNavigate()
  const disabled = EthAmount.compare(bounds.min, bounds.max) >= 0

  const applied: [number, number] = [
    search.priceMin ? priceToStep(search.priceMin, bounds) : 0,
    search.priceMax ? priceToStep(search.priceMax, bounds) : PRICE_STEPS,
  ]
  // Moving the slider only edits a draft; the URL follows "Aplicar".
  const [draft, setDraft] = useState(applied)
  const [syncedKey, setSyncedKey] = useState('')
  const key = `${applied.join('-')}|${bounds.min}|${bounds.max}`
  if (key !== syncedKey) {
    setSyncedKey(key)
    setDraft(applied)
  }

  const low = stepToPrice(draft[0], bounds)
  const high = stepToPrice(draft[1], bounds)

  const apply = () =>
    void navigate({
      search: (prev) =>
        applyCatalogChange(prev, {
          priceMin: draft[0] === 0 ? undefined : low,
          priceMax: draft[1] === PRICE_STEPS ? undefined : high,
        }),
    })

  return (
    <div className="flex flex-col gap-4 px-1">
      <Slider
        min={0}
        max={PRICE_STEPS}
        step={1}
        minStepsBetweenThumbs={0}
        value={draft}
        onValueChange={(value) => setDraft([value[0] ?? 0, value[1] ?? PRICE_STEPS])}
        thumbLabels={['Preço mínimo', 'Preço máximo']}
        disabled={disabled}
      />
      <p className="text-sm" data-testid="price-label">
        Preço: {EthAmount.format(low)} – {EthAmount.format(high)} ETH
      </p>
      <Button type="button" onClick={apply} disabled={disabled} className="self-start">
        Aplicar
      </Button>
    </div>
  )
}

function useSearchPrice() {
  return route.useSearch({ select: ({ priceMin, priceMax }) => ({ priceMin, priceMax }) })
}

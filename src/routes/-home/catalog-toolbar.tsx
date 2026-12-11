import { getRouteApi } from '@tanstack/react-router'
import { Search } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import {
  activeCatalogTab,
  applyCatalogChange,
  catalogTabs,
  type CatalogSort,
  type CatalogTab,
} from '@/modules/catalog'
import { cn } from '@/shared/lib/utils'
import { Label } from '@/shared/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { SORT_LABEL, SORT_OPTIONS } from './catalog-labels'

const route = getRouteApi('/')

const SEARCH_DEBOUNCE_MS = 300

const TAB_LABEL: Record<CatalogTab, string> = {
  all: 'Todos os NFTs',
  newest: 'Novos lançamentos',
  trending: 'Em alta',
}
const TAB_ORDER: ReadonlyArray<CatalogTab> = ['all', 'newest', 'trending']

/**
 * Search is debounced and replaces the history entry; discrete changes
 * (tab, sort) push one, so Back undoes the last change.
 */
export function CatalogSearchField({ className }: { className?: string }) {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const searchId = useId()

  const [draft, setDraft] = useState(search.q)
  const [syncedQ, setSyncedQ] = useState(search.q)
  // Follow the URL when it changes from elsewhere (Back/Forward, "Limpar filtros").
  if (search.q !== syncedQ) {
    setSyncedQ(search.q)
    setDraft(search.q)
  }

  useEffect(() => {
    if (draft.trim() === search.q) return
    const timer = window.setTimeout(() => {
      void navigate({ search: (prev) => applyCatalogChange(prev, { q: draft }), replace: true })
    }, SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [draft, search.q, navigate])

  return (
    <div className={cn('relative', className)}>
      <Label htmlFor={searchId} className="sr-only">
        Buscar
      </Label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-placeholder"
      />
      <input
        id={searchId}
        type="search"
        placeholder="Explorar coleções"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        autoComplete="off"
        className="h-[3.125rem] w-full rounded-[var(--radius-input-mobile)] border border-input bg-card pr-4 pl-12 text-base text-foreground outline-none placeholder:text-placeholder focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:h-11 md:rounded-[var(--radius-input)]"
      />
    </div>
  )
}

export function CatalogTabs() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const active = activeCatalogTab(search)

  const select = (tab: CatalogTab) =>
    void navigate({ search: (prev) => applyCatalogChange(prev, catalogTabs[tab]) })

  return (
    <div role="tablist" aria-label="Tipo de listagem" className="flex gap-2 overflow-x-auto">
      {TAB_ORDER.map((tab) => {
        const selected = active === tab
        return (
          <button
            key={tab}
            id={`catalog-tab-${tab}`}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected || (active === null && tab === 'all') ? 0 : -1}
            onClick={() => select(tab)}
            onKeyDown={(event) => {
              const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
              if (!step) return
              event.preventDefault()
              const next =
                TAB_ORDER[(TAB_ORDER.indexOf(tab) + step + TAB_ORDER.length) % TAB_ORDER.length]!
              select(next)
              document.getElementById(`catalog-tab-${next}`)?.focus()
            }}
            className={cn(
              'shrink-0 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
              selected
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-card hover:text-foreground',
            )}
          >
            {TAB_LABEL[tab]}
          </button>
        )
      })}
    </div>
  )
}

export function CatalogSortSelect() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const sortId = useId()

  return (
    <div className="flex items-center gap-3">
      <Label htmlFor={sortId} className="shrink-0 text-sm">
        Ordenar por
      </Label>
      <Select
        value={search.sort}
        onValueChange={(sort) =>
          void navigate({
            search: (prev) => applyCatalogChange(prev, { sort: sort as CatalogSort }),
          })
        }
      >
        <SelectTrigger id={sortId} className="w-56">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SORT_OPTIONS.map((sort) => (
            <SelectItem key={sort} value={sort}>
              {SORT_LABEL[sort]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

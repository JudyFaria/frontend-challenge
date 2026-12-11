import { z } from 'zod'
import {
  NFT_CATEGORIES,
  catalogSortSchema,
  nftCategorySchema,
  type CatalogListParams,
  type NftCategory,
} from '@/contracts/catalog'
import { EthAmount, ethDecimalSchema } from '@/shared/kernel'

/**
 * CatalogQuery: the catalog state that lives in the URL (search, filters,
 * sort, page). One schema serves the route's `validateSearch`, the API params
 * and the "a filter change resets pagination" rule.
 */

export const CATALOG_PAGE_SIZE = 9

// The router JSON-parses search values ("12" → 12), so text fields accept numbers too.
const text = z.preprocess(
  (value) => (typeof value === 'number' ? String(value) : value),
  z.string(),
)

const categories = z
  .array(nftCategorySchema)
  // Canonical order + no duplicates keeps URLs and query keys stable.
  .transform((list) => NFT_CATEGORIES.filter((category) => list.includes(category)))

export const catalogSearchSchema = z
  .object({
    q: text.pipe(z.string().trim().max(100)).default('').catch(''),
    category: categories.default([]).catch([]),
    available: z.boolean().default(false).catch(false),
    featured: z.boolean().default(false).catch(false),
    priceMin: text.pipe(ethDecimalSchema).optional().catch(undefined),
    priceMax: text.pipe(ethDecimalSchema).optional().catch(undefined),
    sort: catalogSortSchema.default('featured').catch('featured'),
    page: z.number().int().min(1).default(1).catch(1),
  })
  .transform((search) => {
    // An inverted range (priceMin > priceMax) is normalized by swapping the bounds.
    const { priceMin, priceMax } = search
    return priceMin && priceMax && EthAmount.compare(priceMin, priceMax) > 0
      ? { ...search, priceMin: priceMax, priceMax: priceMin }
      : search
  })

export type CatalogSearch = z.output<typeof catalogSearchSchema>
export type CatalogChange = Partial<Omit<CatalogSearch, 'page'>>

/** Values stripped from the URL to keep it short (see stripSearchParams). */
export const CATALOG_SEARCH_DEFAULTS = {
  q: '',
  category: [] as Array<NftCategory>,
  available: false,
  featured: false,
  sort: 'featured',
  page: 1,
} satisfies Partial<CatalogSearch>

/** Any change to search, filters or sort goes back to the first page. */
export function applyCatalogChange(current: CatalogSearch, change: CatalogChange): CatalogSearch {
  return catalogSearchSchema.parse({ ...current, ...change, page: 1 })
}

export function toggleCategory(current: CatalogSearch, category: NftCategory): CatalogSearch {
  const category_ = current.category.includes(category)
    ? current.category.filter((item) => item !== category)
    : [...current.category, category]
  return applyCatalogChange(current, { category: category_ })
}

export function goToPage(current: CatalogSearch, page: number): CatalogSearch {
  return { ...current, page: Math.max(1, Math.trunc(page)) }
}

export function hasActiveFilters(search: CatalogSearch): boolean {
  return (
    search.q !== '' ||
    search.category.length > 0 ||
    search.available ||
    search.featured ||
    search.priceMin !== undefined ||
    search.priceMax !== undefined
  )
}

/** URL state → GET /nfts params (omits empty values so query keys stay minimal). */
export function toCatalogListParams(search: CatalogSearch): CatalogListParams {
  return {
    ...(search.q && { q: search.q }),
    ...(search.category.length > 0 && { category: search.category }),
    ...(search.available && { onlyAvailable: true }),
    ...(search.featured && { featured: true }),
    ...(search.priceMin && { priceMin: search.priceMin }),
    ...(search.priceMax && { priceMax: search.priceMax }),
    sort: search.sort,
    page: search.page,
    pageSize: CATALOG_PAGE_SIZE,
  }
}

/**
 * Catalog tabs are shortcuts over the query: "Todos" and "Novos lançamentos"
 * write `sort`, "Em alta" restricts to featured NFTs.
 */
export const catalogTabs = {
  all: { sort: 'featured', featured: false },
  newest: { sort: 'newest', featured: false },
  trending: { sort: 'featured', featured: true },
} as const satisfies Record<string, CatalogChange>

export type CatalogTab = keyof typeof catalogTabs

/** The tab the URL state corresponds to, or null when another sort is selected. */
export function activeCatalogTab(search: CatalogSearch): CatalogTab | null {
  if (search.featured) return 'trending'
  if (search.sort === 'newest') return 'newest'
  if (search.sort === 'featured') return 'all'
  return null
}

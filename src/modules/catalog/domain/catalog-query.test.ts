import { EthAmount } from '@/shared/kernel'
import { describe, expect, it } from 'vitest'
import {
  applyCatalogChange,
  catalogSearchSchema,
  catalogTabs,
  CATALOG_PAGE_SIZE,
  activeCatalogTab,
  goToPage,
  hasActiveFilters,
  toCatalogListParams,
  toggleCategory,
} from './catalog-query'

const eth = (value: string) => EthAmount.parse(value)
const parse = (input: Record<string, unknown>) => catalogSearchSchema.parse(input)

describe('catalogSearchSchema', () => {
  it('fills defaults for an empty URL', () => {
    expect(parse({})).toEqual({
      q: '',
      category: [],
      available: false,
      featured: false,
      priceMin: undefined,
      priceMax: undefined,
      sort: 'featured',
      page: 1,
    })
  })

  it('falls back field by field on malformed values instead of failing', () => {
    const search = parse({
      q: 42,
      category: ['digital-art', 'nope'],
      sort: 'random',
      page: -3,
      priceMin: '1e5',
    })
    expect(search.q).toBe('42')
    expect(search.category).toEqual([])
    expect(search.sort).toBe('featured')
    expect(search.page).toBe(1)
    expect(search.priceMin).toBeUndefined()
  })

  it('canonicalizes category order and duplicates', () => {
    expect(parse({ category: ['music', 'digital-art', 'music'] }).category).toEqual([
      'digital-art',
      'music',
    ])
  })

  it('canonicalizes prices (the router may hand them over as numbers)', () => {
    expect(parse({ priceMin: 0.5, priceMax: '2.00' })).toMatchObject({
      priceMin: '0.5',
      priceMax: '2',
    })
  })
})

describe('catalog changes', () => {
  const onPage3 = parse({ page: 3, category: ['digital-art'] })

  it('resets pagination when a filter, search or sort changes', () => {
    expect(applyCatalogChange(onPage3, { q: 'ape' }).page).toBe(1)
    expect(applyCatalogChange(onPage3, { sort: 'price-asc' }).page).toBe(1)
    expect(toggleCategory(onPage3, 'music')).toMatchObject({
      page: 1,
      category: ['digital-art', 'music'],
    })
  })

  it('keeps filters when only the page changes', () => {
    expect(goToPage(onPage3, 4)).toMatchObject({ page: 4, category: ['digital-art'] })
  })

  it('toggles a category off', () => {
    expect(toggleCategory(onPage3, 'digital-art').category).toEqual([])
  })

  it('detects active filters', () => {
    expect(hasActiveFilters(parse({}))).toBe(false)
    expect(hasActiveFilters(onPage3)).toBe(true)
  })
})

describe('toCatalogListParams', () => {
  it('omits empty values', () => {
    expect(toCatalogListParams(parse({}))).toEqual({ sort: 'featured', page: 1, pageSize: 9 })
  })

  it('maps URL state to API params', () => {
    const params = toCatalogListParams(
      parse({ q: 'ape', category: ['digital-art'], available: true, priceMax: '3' }),
    )
    expect(params).toEqual({
      q: 'ape',
      category: ['digital-art'],
      onlyAvailable: true,
      priceMax: '3',
      sort: 'featured',
      page: 1,
      pageSize: 9,
    })
  })
})

describe('price range normalization', () => {
  it('swaps priceMin and priceMax when they are inverted', () => {
    expect(parse({ priceMin: '5', priceMax: '1.5' })).toMatchObject({
      priceMin: '1.5',
      priceMax: '5',
    })
  })

  it('compares as decimals, not as text', () => {
    expect(parse({ priceMin: '10', priceMax: '9' })).toMatchObject({
      priceMin: '9',
      priceMax: '10',
    })
  })

  it('keeps an open-ended range as is', () => {
    const search = parse({ priceMin: '2' })
    expect(search.priceMin).toBe('2')
    expect(search.priceMax).toBeUndefined()
  })

  it('applies a price range and goes back to page 1', () => {
    const current = parse({ page: 4 })
    expect(applyCatalogChange(current, { priceMin: eth('1'), priceMax: eth('3') })).toMatchObject({
      page: 1,
      priceMin: '1',
      priceMax: '3',
    })
    expect(applyCatalogChange(current, { priceMin: eth('3'), priceMax: eth('1') })).toMatchObject({
      priceMin: '1',
      priceMax: '3',
    })
  })

  it('counts a price range as an active filter and sends it to the API', () => {
    const search = parse({ priceMin: '1' })
    expect(hasActiveFilters(search)).toBe(true)
    expect(toCatalogListParams(search)).toMatchObject({ priceMin: '1' })
  })
})

describe('page size', () => {
  it('is 9 (3×3 grid)', () => {
    expect(CATALOG_PAGE_SIZE).toBe(9)
  })
})

describe('catalog tabs', () => {
  it('maps each tab to a query change', () => {
    expect(catalogTabs.all).toEqual({ sort: 'featured', featured: false })
    expect(catalogTabs.newest).toEqual({ sort: 'newest', featured: false })
    expect(catalogTabs.trending).toEqual({ sort: 'featured', featured: true })
  })

  it('derives the active tab from the URL state', () => {
    expect(activeCatalogTab(parse({}))).toBe('all')
    expect(activeCatalogTab(parse({ sort: 'newest' }))).toBe('newest')
    expect(activeCatalogTab(parse({ featured: true }))).toBe('trending')
    expect(activeCatalogTab(parse({ sort: 'price-asc' }))).toBeNull()
  })

  it('switching tabs resets the page and keeps the other filters', () => {
    const current = parse({ page: 3, category: ['music'], sort: 'newest' })
    expect(applyCatalogChange(current, catalogTabs.trending)).toMatchObject({
      page: 1,
      category: ['music'],
      sort: 'featured',
      featured: true,
    })
    expect(applyCatalogChange(current, catalogTabs.all)).toMatchObject({
      sort: 'featured',
      featured: false,
    })
  })

  it('"Ordenar por" and tabs share the same sort', () => {
    const afterSelect = applyCatalogChange(parse({}), { sort: 'newest' })
    expect(activeCatalogTab(afterSelect)).toBe('newest')
  })

  it('sends featured only when set, and treats it as an active filter', () => {
    const search = parse({ featured: true })
    expect(toCatalogListParams(search)).toMatchObject({ featured: true })
    expect(toCatalogListParams(parse({}))).not.toHaveProperty('featured')
    expect(hasActiveFilters(search)).toBe(true)
  })
})

import { describe, expect, it } from 'vitest'
import { catalogListParamsSchema } from '@/contracts/catalog'
import { EthAmount, type EthDecimal } from '@/shared/kernel'
import { NFT_COUNT } from '../../fixtures/catalog'
import { buildInitialState } from '../../fixtures'
import { getScenario } from '../../scenarios/scenarios'
import { listHighlights, listNfts, updateEditions } from './service'

const state = () => buildInitialState(getScenario('default'))
const params = (input: Record<string, unknown> = {}) =>
  catalogListParamsSchema.parse({ sort: 'featured', page: 1, pageSize: 12, ...input })

describe('catalog fixtures', () => {
  it('are deterministic for a seed', () => {
    expect(state()).toEqual(state())
  })

  it('cover every category, sold-out items and multiple pages', () => {
    const page = listNfts(state(), params({ pageSize: 48 }))
    expect(page.totalItems).toBe(NFT_COUNT)
    expect(page.totalPages).toBeGreaterThan(1)
    expect(listNfts(state(), params({ onlyAvailable: true })).totalItems).toBeLessThan(NFT_COUNT)
  })
})

describe('listNfts', () => {
  it('paginates without overlap', () => {
    const first = listNfts(state(), params({ page: 1 })).items.map((item) => item.id)
    const second = listNfts(state(), params({ page: 2 })).items.map((item) => item.id)
    expect(first).toHaveLength(12)
    expect(first.some((id) => second.includes(id))).toBe(false)
  })

  it('combines search and category filters', () => {
    const result = listNfts(state(), params({ q: 'galaxy', category: ['digital-art'] }))
    expect(result.items.length).toBeGreaterThan(0)
    for (const item of result.items) {
      expect(item.category).toBe('digital-art')
      expect(`${item.name} ${item.creator.name}`.toLowerCase()).toContain('galaxy')
    }
  })

  it('filters by price range and sorts by price', () => {
    const result = listNfts(
      state(),
      params({ priceMin: '1', priceMax: '3', sort: 'price-asc', pageSize: 48 }),
    )
    const prices = result.items.map((item) => item.priceFrom as EthDecimal)
    for (const price of prices) {
      expect(EthAmount.compare(price, EthAmount.parse('1'))).toBeGreaterThanOrEqual(0)
      expect(EthAmount.compare(price, EthAmount.parse('3'))).toBeLessThanOrEqual(0)
    }
    const sorted = [...prices].sort(EthAmount.compare)
    expect(prices).toEqual(sorted)
  })

  it('returns an empty page when nothing matches', () => {
    expect(listNfts(state(), params({ q: 'does-not-exist' }))).toMatchObject({
      items: [],
      totalItems: 0,
      totalPages: 0,
    })
  })
})

describe('listNfts facets', () => {
  const total = (facets: Record<string, number>) =>
    Object.values(facets).reduce((sum, count) => sum + count, 0)

  it('counts every one of the 9 categories and sums to the catalog size', () => {
    const { facets } = listNfts(state(), params())
    expect(Object.keys(facets.categories)).toHaveLength(9)
    expect(total(facets.categories)).toBe(NFT_COUNT)
    for (const count of Object.values(facets.categories)) expect(count).toBeGreaterThan(0)
  })

  it('ignores the category selection itself but respects the other filters', () => {
    const all = listNfts(state(), params()).facets.categories
    const selected = listNfts(state(), params({ category: ['music'] })).facets.categories
    expect(selected).toEqual(all)

    const searched = listNfts(state(), params({ q: 'galaxy', category: ['music'] }))
    expect(total(searched.facets.categories)).toBeLessThan(NFT_COUNT)
    const withoutCategory = listNfts(state(), params({ q: 'galaxy' }))
    expect(searched.facets.categories).toEqual(withoutCategory.facets.categories)
  })

  it('reports price bounds of the catalog filtered without the price range', () => {
    const unfiltered = listNfts(state(), params()).facets.price
    const ranged = listNfts(state(), params({ priceMin: '1', priceMax: '2' })).facets.price
    expect(ranged).toEqual(unfiltered)
    expect(EthAmount.compare(unfiltered.min, unfiltered.max)).toBeLessThan(0)

    const music = listNfts(state(), params({ category: ['music'], pageSize: 48 }))
    for (const item of music.items) {
      expect(
        EthAmount.compare(item.priceFrom as EthDecimal, music.facets.price.min),
      ).toBeGreaterThanOrEqual(0)
      expect(
        EthAmount.compare(item.priceFrom as EthDecimal, music.facets.price.max),
      ).toBeLessThanOrEqual(0)
    }
  })

  it('keeps reachable facets when the filters match nothing', () => {
    const result = listNfts(state(), params({ q: 'does-not-exist' }))
    expect(result.totalItems).toBe(0)
    expect(total(result.facets.categories)).toBe(0)
    expect(result.facets.price).toEqual({ min: '0', max: '0' })
  })
})

describe('listNfts featured', () => {
  it('returns only NFTs with a featured rank', () => {
    const result = listNfts(state(), params({ featured: true, pageSize: 48 }))
    expect(result.items.map((item) => item.id)).toEqual(
      listHighlights(state()).map((item) => item.id),
    )
  })
})

describe('summary priceTo', () => {
  it('is the highest edition price, never below priceFrom', () => {
    for (const item of listNfts(state(), params({ pageSize: 48 })).items) {
      expect(
        EthAmount.compare(item.priceTo as EthDecimal, item.priceFrom as EthDecimal),
      ).toBeGreaterThanOrEqual(0)
    }
  })
})

describe('listHighlights', () => {
  it('returns featured NFTs in rank order', () => {
    expect(listHighlights(state()).map((item) => item.id)).toEqual([
      'nft-001',
      'nft-002',
      'nft-003',
      'nft-004',
      'nft-005',
      'nft-006',
    ])
  })
})

describe('updateEditions', () => {
  it('changes price/stock, bumps the version and describes the event', () => {
    const draft = state()
    const versionBefore = draft.nfts['nft-001']!.version
    const update = updateEditions(draft, 'nft-001', [
      { id: 'nft-001-standard', price: '0.01' as EthDecimal, available: 0 },
    ])
    expect(update?.version).toBe(versionBefore + 1)
    expect(update?.data.priceFrom).toBe('0.01')
    expect(
      update?.data.editions.find((edition) => edition.id === 'nft-001-standard')?.available,
    ).toBe(0)
  })

  it('returns null for an unknown NFT', () => {
    expect(updateEditions(state(), 'nope', [])).toBeNull()
  })
})

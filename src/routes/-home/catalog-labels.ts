import type { CatalogSort, NftCategory } from '@/modules/catalog'

/** pt-BR copy for contract enums (labels live in the UI, not in the contract). */
export const CATEGORY_LABEL: Record<NftCategory, string> = {
  'digital-art': 'Arte digital',
  photography: 'Fotografia',
  music: 'Música',
  '3d-art': 'Arte 3D',
  collectibles: 'Colecionáveis',
  generative: 'Generativa',
  gaming: 'Jogos',
  memberships: 'Assinaturas',
  utility: 'Utilidade',
}

export const SORT_LABEL: Record<CatalogSort, string> = {
  newest: 'Listados recentemente',
  featured: 'Em destaque',
  'price-asc': 'Menor preço',
  'price-desc': 'Maior preço',
  'name-asc': 'Nome A–Z',
}

/** Order shown in "Ordenar por". */
export const SORT_OPTIONS: ReadonlyArray<CatalogSort> = [
  'newest',
  'featured',
  'price-asc',
  'price-desc',
  'name-asc',
]

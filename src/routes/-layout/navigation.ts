/** Pure navigation model for the global layout (header nav, mobile tab bar). */

export type MainNavItem =
  | { id: string; label: string; kind: 'link'; to: '/'; hash?: string }
  | { id: string; label: string; kind: 'soon' }

export const MAIN_NAV: readonly MainNavItem[] = [
  { id: 'home', label: 'Início', kind: 'link', to: '/' },
  { id: 'market', label: 'Mercado', kind: 'link', to: '/', hash: 'catalogo' },
  { id: 'creators', label: 'Criadores', kind: 'soon' },
  { id: 'learn', label: 'Aprenda', kind: 'soon' },
]

/** The design shows the header divider only on Início, Perfil and Carteiras. */
const DIVIDER_PATHS = new Set(['/', '/profile', '/wallets'])

export function hasHeaderDivider(pathname: string): boolean {
  return DIVIDER_PATHS.has(pathname)
}

export function accountDestination(hasSession: boolean): '/profile' | '/login' {
  return hasSession ? '/profile' : '/login'
}

/** Mobile tab bar: only destinations that exist in the domain (no Favoritos, no scan). */
export const TAB_BAR = [
  { id: 'home', label: 'Início' },
  { id: 'cart', label: 'Carrinho' },
  { id: 'account', label: 'Perfil' },
] as const

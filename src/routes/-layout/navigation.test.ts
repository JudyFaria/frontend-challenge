import { describe, expect, it } from 'vitest'
import { accountDestination, hasHeaderDivider, MAIN_NAV, TAB_BAR } from './navigation'

describe('MAIN_NAV', () => {
  it('lists the four design items in order', () => {
    expect(MAIN_NAV.map((item) => item.label)).toEqual([
      'Início',
      'Mercado',
      'Criadores',
      'Aprenda',
    ])
  })

  it('only exposes routable items for destinations that exist', () => {
    const routable = MAIN_NAV.filter((item) => item.kind === 'link').map((item) => item.label)
    expect(routable).toEqual(['Início', 'Mercado'])
  })

  it('marks out-of-scope items as coming soon, never as links', () => {
    const soon = MAIN_NAV.filter((item) => item.kind === 'soon').map((item) => item.label)
    expect(soon).toEqual(['Criadores', 'Aprenda'])
  })

  it('points Mercado to the catalog anchor on the home', () => {
    expect(MAIN_NAV.find((item) => item.label === 'Mercado')).toMatchObject({
      kind: 'link',
      to: '/',
      hash: 'catalogo',
    })
  })
})

describe('hasHeaderDivider', () => {
  it.each(['/', '/profile', '/wallets'])('shows the divider on %s', (path) => {
    expect(hasHeaderDivider(path)).toBe(true)
  })

  it.each(['/nfts/nft-001', '/cart', '/checkout', '/orders/o-1'])(
    'hides the divider on market screen %s',
    (path) => {
      expect(hasHeaderDivider(path)).toBe(false)
    },
  )
})

describe('accountDestination', () => {
  it('goes to the profile with an active session', () => {
    expect(accountDestination(true)).toBe('/profile')
  })

  it('goes to login without a session', () => {
    expect(accountDestination(false)).toBe('/login')
  })
})

describe('TAB_BAR', () => {
  it('only contains destinations that have a route', () => {
    expect(TAB_BAR.map((item) => item.id)).toEqual(['home', 'cart', 'account'])
  })
})

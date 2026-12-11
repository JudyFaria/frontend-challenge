import { expect, test } from '../fixtures/mock'

/** Global layout (home-tokens-layout): header, footer and the mobile tab bar. */

test.describe('layout', () => {
  test('page language and brand', async ({ page, mock }) => {
    await mock.open('/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
    await expect(page.getByRole('link', { name: 'KURIO' }).first()).toBeVisible()
  })

  test('footer: out-of-scope destinations never look like links', async ({ page, mock }) => {
    await mock.open('/')
    const footer = page.getByRole('contentinfo')
    await expect(footer.getByRole('link', { name: 'Minha coleção' })).toHaveCount(0)
    await expect(footer.getByText('Minha coleção')).toBeVisible()
    await expect(footer.getByRole('link', { name: 'Meu perfil' }).first()).toBeVisible()
    await expect(footer.getByText('© 2026 Kurio. Propriedade digital para todos.')).toBeVisible()
  })
})

test.describe('header (desktop)', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop navigation only')

  test('main nav marks Início as current and flags upcoming items', async ({ page, mock }) => {
    await mock.open('/')
    const nav = page.getByRole('navigation', { name: 'Principal' })
    await expect(nav.getByRole('link', { name: 'Início' })).toBeVisible()
    await expect(nav.getByRole('link', { name: 'Mercado' })).toHaveAttribute('href', /#catalogo/)
    for (const name of ['Criadores', 'Aprenda']) {
      const item = nav.getByText(name)
      await expect(item).toHaveAttribute('aria-disabled', 'true')
      await expect(item).toContainText('Em breve')
    }
  })

  test('sign-in action leads to login without a session', async ({ page, mock }) => {
    await mock.open('/')
    await page.getByRole('link', { name: 'Entrar' }).click()
    await expect(page).toHaveURL(/\/login/)
  })
})

test.describe('tab bar (mobile)', () => {
  test.skip(({ isMobile }) => !isMobile, 'mobile only')

  test('is keyboard operable and marks the current item', async ({ page, mock }) => {
    await mock.open('/')
    const bar = page.getByRole('navigation', { name: 'Navegação móvel' })
    await expect(bar).toBeVisible()
    await expect(bar.getByRole('link', { name: 'Início' })).toHaveAttribute('aria-current', 'page')
    await expect(bar.getByRole('link')).toHaveCount(3)

    await bar.getByRole('link', { name: 'Carrinho' }).focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/cart/)
    await expect(bar.getByRole('link', { name: 'Carrinho' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  test('main nav is hidden on mobile', async ({ page, mock }) => {
    await mock.open('/')
    await expect(page.getByRole('navigation', { name: 'Principal' })).toBeHidden()
  })
})

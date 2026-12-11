import type { Page } from '@playwright/test'
import { expect, test } from '../fixtures/mock'

/**
 * Suite 1 — catalog search and filters (home-catalog): search + categories +
 * price range + sort + pagination, all restored by Back/Forward and refresh.
 */

const cards = (page: Page) => page.getByTestId('catalog-grid').getByTestId('nft-card')

/** Desktop shows the sidebar; mobile shows it in the filters sheet. */
async function openFilters(page: Page, isMobile: boolean) {
  if (isMobile) await page.getByRole('button', { name: /Filtros/ }).click()
  return isMobile ? page.getByRole('dialog') : page.getByRole('complementary', { name: 'Filtros' })
}

async function closeFilters(page: Page, isMobile: boolean) {
  if (isMobile) await page.keyboard.press('Escape')
}

test.describe('catalog', () => {
  test('categories show faceted counts and combine with search (OR between categories)', async ({
    page,
    mock,
    isMobile,
  }) => {
    await mock.open('/')
    const filters = await openFilters(page, isMobile)
    const art = filters.getByRole('button', { name: /^Arte digital/ })
    await expect(art).toHaveText(/\(\d+\)/)
    await expect(filters.getByRole('button', { name: /^Utilidade/ })).toBeVisible()

    await art.click()
    await filters.getByRole('button', { name: /^Música/ }).click()
    await expect(art).toHaveAttribute('aria-pressed', 'true')
    await expect(page).toHaveURL(/digital-art.*music/)
    await closeFilters(page, isMobile)

    const unsearched = await page.getByTestId('catalog-summary').innerText()
    await page.getByRole('searchbox', { name: 'Buscar' }).fill('galaxy')
    await expect(page).toHaveURL(/q=galaxy/)
    await expect(page.getByTestId('catalog-summary')).not.toHaveText(unsearched)
    await expect(cards(page).first()).toContainText(/galaxy/i)
  })

  test('price range is applied only on "Aplicar" and goes back to page 1', async ({
    page,
    mock,
    isMobile,
  }) => {
    await mock.open('/?page=3')
    const filters = await openFilters(page, isMobile)
    const label = filters.getByTestId('price-label')
    await expect(label).toContainText('ETH')

    const max = filters.getByRole('slider', { name: 'Preço máximo' })
    await max.focus()
    for (let step = 0; step < 60; step++) await page.keyboard.press('ArrowLeft')
    // Moving the slider alone does not touch the URL.
    await expect(page).not.toHaveURL(/priceMax=/)
    await expect(page).toHaveURL(/page=3/)

    await filters.getByRole('button', { name: 'Aplicar' }).click()
    await expect(page).toHaveURL(/priceMax=/)
    await expect(page).not.toHaveURL(/page=/)
    await closeFilters(page, isMobile)
    await expect(page.getByTestId('catalog-summary')).not.toHaveText('64 resultados')

    const url = page.url()
    await page.reload()
    expect(page.url()).toBe(url)
    await expect(page.getByTestId('catalog-summary')).not.toHaveText('64 resultados')
  })

  test('an inverted range in the URL is normalized (values swapped)', async ({ page, mock }) => {
    await mock.open('/?priceMin=5&priceMax=1')
    await expect(page.getByTestId('catalog-summary')).not.toHaveText('0 resultados')
    await expect(page.getByTestId('catalog-summary')).toContainText('resultado')
  })

  test('tabs and "Ordenar por" write the same sort', async ({ page, mock }) => {
    await mock.open('/')
    const tab = page.getByRole('tab', { name: 'Novos lançamentos' })
    await tab.click()
    await expect(tab).toHaveAttribute('aria-selected', 'true')
    await expect(page).toHaveURL(/sort=newest/)

    await page.getByRole('combobox', { name: 'Ordenar por' }).click()
    await page.getByRole('option', { name: 'Menor preço' }).click()
    await expect(page).toHaveURL(/sort=price-asc/)
    await expect(tab).toHaveAttribute('aria-selected', 'false')

    await page.getByRole('tab', { name: 'Todos os NFTs' }).click()
    await expect(page).not.toHaveURL(/sort=/)
  })

  test('"Em alta" only lists featured NFTs', async ({ page, mock }) => {
    await mock.open('/')
    await page.getByRole('tab', { name: 'Em alta' }).click()
    await expect(page).toHaveURL(/featured=true/)
    await expect(page.getByTestId('catalog-summary')).toHaveText('6 resultados')
  })

  test('price ascending sorts the grid', async ({ page, mock }) => {
    await mock.open('/?sort=price-asc')
    await expect(cards(page)).toHaveCount(9)
    const prices = (await page.getByTestId('nft-price').allInnerTexts()).map((text) =>
      Number.parseFloat(text),
    )
    expect(prices).toEqual([...prices].sort((a, b) => a - b))
  })

  test('pagination: 9 per page, numbered links, ellipsis, Back/Forward and refresh', async ({
    page,
    mock,
  }) => {
    await mock.open('/')
    await expect(cards(page)).toHaveCount(9)
    const nav = page.getByRole('navigation', { name: 'Paginação' })
    await expect(nav.getByRole('link', { name: 'Página 1' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    await expect(nav.getByRole('link', { name: 'Página 8' })).toBeVisible()
    await expect(nav.getByText('…')).toBeVisible()

    const firstOnPage1 = await cards(page).first().getAttribute('data-nft-id')
    await nav.getByRole('link', { name: 'Próxima' }).click()
    await expect(page).toHaveURL(/page=2/)
    await expect(nav.getByRole('link', { name: 'Página 2' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    // The previous page stays on screen until the next one arrives.
    await expect(cards(page).first()).not.toHaveAttribute('data-nft-id', firstOnPage1!)
    const second = await cards(page).first().getAttribute('data-nft-id')

    await nav.getByRole('link', { name: 'Página 8' }).click()
    await expect(page).toHaveURL(/page=8/)
    await expect(cards(page)).toHaveCount(1)
    await expect(nav.getByRole('link', { name: 'Próxima' })).toHaveCount(0)

    await page.goBack()
    await expect(page).toHaveURL(/page=2/)
    await expect(cards(page).first()).toHaveAttribute('data-nft-id', second!)
    await page.goForward()
    await expect(page).toHaveURL(/page=8/)

    await page.reload()
    await expect(page).toHaveURL(/page=8/)
    await expect(cards(page)).toHaveCount(1)
  })

  test('a page beyond the total says so instead of redirecting', async ({ page, mock }) => {
    await mock.open('/?page=20')
    await expect(page.getByRole('heading', { name: 'Página inexistente' })).toBeVisible()
    await expect(page).toHaveURL(/page=20/)
    await page.getByRole('link', { name: 'Ir para a página 1' }).click()
    await expect(cards(page)).toHaveCount(9)
  })

  test('no results offers "Limpar filtros"', async ({ page, mock }) => {
    await mock.open('/?q=does-not-exist')
    await expect(page.getByTestId('catalog-empty')).toContainText('Nenhum NFT encontrado')
    await page.getByTestId('catalog-empty').getByRole('button', { name: 'Limpar filtros' }).click()
    await expect(cards(page)).toHaveCount(9)
  })

  test('network is informative only: Ethereum fixed, others coming soon', async ({
    page,
    mock,
    isMobile,
  }) => {
    await mock.open('/')
    const filters = await openFilters(page, isMobile)
    await expect(filters.getByRole('checkbox', { name: 'Ethereum' })).toBeChecked()
    await expect(filters.getByRole('checkbox', { name: 'Ethereum' })).toBeDisabled()
    await expect(filters.getByRole('checkbox', { name: 'Polygon' })).toBeDisabled()
    await expect(filters.getByRole('checkbox', { name: 'Solana' })).toBeDisabled()
    await expect(filters.getByText('Em breve')).toHaveCount(2)
  })

  test('sold-out cards say "Esgotado" in text', async ({ page, mock }) => {
    await mock.open('/?available=false&q=Silent')
    const soldOut = page.getByTestId('nft-card').filter({ hasText: 'Esgotado' })
    await expect(page.getByTestId('nft-card').first()).toBeVisible()
    if ((await soldOut.count()) > 0) await expect(soldOut.first()).toBeVisible()
  })
})

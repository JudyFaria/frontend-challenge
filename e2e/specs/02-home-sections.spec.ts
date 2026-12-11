import { expect, test } from '../fixtures/mock'

/** Home sections (home-sections): featured NFT card, banners, journal, benefits and newsletter. */

test.describe('featured NFT card', () => {
  test('shows the rank-4 highlight with a link to its page', async ({ page, mock }) => {
    await mock.open('/')
    const card = page.getByTestId('featured-nft')
    await expect(card).toBeVisible()
    await expect(card.getByRole('heading', { name: 'NFT EM DESTAQUE' })).toBeVisible()
    await expect(card.getByTestId('featured-nft-badge')).toHaveText('OFERTA LIMITADA')
    await expect(card).toHaveAttribute('data-nft-id', 'nft-004')
    await card.getByRole('link').click()
    await expect(page).toHaveURL(/\/nfts\/nft-004/)
  })

  test('nft.updated on the rank-4 highlight updates the card', async ({ page, mock }) => {
    await mock.open('/')
    await mock.waitForRealtime()
    const card = page.getByTestId('featured-nft')
    await expect(card).toBeVisible()

    await mock.updateNft('nft-004', [{ id: 'nft-004-standard', price: '0.321' }])
    await expect(card.getByTestId('featured-nft-price')).toHaveText('0.321 ETH')
  })

  test('sold out swaps the badge to "ESGOTADO"', async ({ page, mock }) => {
    await mock.open('/')
    await mock.waitForRealtime()
    const card = page.getByTestId('featured-nft')
    await expect(card).toBeVisible()

    const editions = await page.evaluate(async () => {
      const response = await fetch('/api/v1/nfts/nft-004')
      const body = (await response.json()) as { nft: { editions: Array<{ id: string }> } }
      return body.nft.editions.map((edition) => edition.id)
    })
    await mock.updateNft(
      'nft-004',
      editions.map((id) => ({ id, available: 0 })),
    )
    await expect(card.getByTestId('featured-nft-badge')).toHaveText('ESGOTADO')
  })

  test('disappears with an empty catalog', async ({ page, mock }) => {
    await mock.open('/', 'empty-catalog')
    await expect(page.getByTestId('catalog-empty')).toBeVisible()
    await expect(page.getByTestId('featured-nft')).toHaveCount(0)
    await expect(page.getByTestId('featured-nft-skeleton')).toHaveCount(0)
  })

  test('disappears when highlights fail', async ({ page, mock }) => {
    await mock.open('/', 'server-errors')
    await expect(page.getByTestId('featured-nft-skeleton')).toHaveCount(0, { timeout: 15_000 })
    await expect(page.getByTestId('featured-nft')).toHaveCount(0)
  })

  test('shows an aria-busy skeleton on a slow network', async ({ page, mock }) => {
    await mock.open('/', 'slow-network')
    await expect(page.getByTestId('featured-nft-skeleton')).toHaveAttribute('aria-busy', 'true')
  })
})

test.describe('banners', () => {
  test('"Arte digital selecionada" opens the filtered catalog and Back restores the home', async ({
    page,
    mock,
  }) => {
    await mock.open('/')
    const banner = page.getByTestId('promo-banners')
    await banner.scrollIntoViewIfNeeded()
    await banner
      .getByRole('listitem')
      .filter({ hasText: 'Arte digital selecionada' })
      .getByRole('link', { name: /Explorar/ })
      .click()
    await expect(page).toHaveURL(/digital-art/)
    await expect(page).toHaveURL(/#catalogo/)
    await expect(page.getByTestId('catalog-summary')).not.toHaveText('64 resultados')
    for (const card of await page.getByTestId('catalog-grid').getByTestId('nft-card').all()) {
      await expect(card).toBeVisible()
    }

    await page.goBack()
    await expect(page).not.toHaveURL(/digital-art/)
    await expect(page.getByTestId('catalog-summary')).toHaveText('64 resultados')
  })

  test('"Lançamentos gênesis" opens the catalog sorted by newest', async ({ page, mock }) => {
    await mock.open('/')
    await page
      .getByTestId('promo-banners')
      .getByRole('link', { name: /Explorar/ })
      .first()
      .click()
    await expect(page).toHaveURL(/sort=newest/)
    await expect(page.getByRole('tab', { name: 'Novos lançamentos' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })
})

test.describe('journal', () => {
  test('lists the four articles; "Ler mais" is not a link', async ({ page, mock }) => {
    await mock.open('/')
    const journal = page.getByRole('region', { name: 'Artigos do Diário da Cunhagem' })
    await expect(page.getByRole('heading', { name: 'Diário da Cunhagem' })).toBeAttached()
    await expect(journal.getByRole('heading', { level: 3 })).toHaveCount(4)
    await expect(journal.getByText('12 de setembro')).toBeAttached()
    await expect(journal.getByRole('link')).toHaveCount(0)
    await expect(journal.getByText('Ler mais →').first()).toHaveAttribute('aria-disabled', 'true')
  })
})

test.describe('newsletter', () => {
  test('an invalid email shows an inline error tied to the field', async ({ page, mock }) => {
    await mock.open('/')
    const field = page.getByRole('textbox', { name: 'E-mail' })
    await field.scrollIntoViewIfNeeded()
    await field.fill('not-an-email')
    await page.getByRole('button', { name: 'Enviar' }).click()
    await expect(field).toHaveAttribute('aria-invalid', 'true')
    const message = page.getByTestId('newsletter-message')
    await expect(message).toContainText('e-mail válido')
    await expect(field).toHaveAttribute('aria-describedby', (await message.getAttribute('id'))!)
  })

  test('a valid email never shows success and sends no request', async ({ page, mock }) => {
    await mock.open('/')
    const field = page.getByRole('textbox', { name: 'E-mail' })
    await field.scrollIntoViewIfNeeded()

    const requests: Array<string> = []
    page.on('request', (request) => {
      if (request.method() !== 'GET') requests.push(`${request.method()} ${request.url()}`)
    })

    await field.fill('  ana@example.com  ')
    await page.getByRole('button', { name: 'Enviar' }).click()
    const message = page.getByTestId('newsletter-message')
    await expect(message).toHaveText('A inscrição na newsletter ainda não está disponível.')
    await expect(page.getByText(/sucesso|inscrito|obrigad/i)).toHaveCount(0)

    // Submitting again re-announces without duplicating the visible text.
    await page.getByRole('button', { name: 'Enviar' }).click()
    await expect(page.getByTestId('newsletter-message')).toHaveCount(1)
    await expect(page.getByTestId('newsletter-message')).toHaveText(
      'A inscrição na newsletter ainda não está disponível.',
    )
    expect(requests).toEqual([])
  })
})

test.describe('layout', () => {
  for (const width of [390, 768]) {
    test(`home content has no horizontal overflow at ${width}px`, async ({ page, mock }) => {
      await page.setViewportSize({ width, height: 900 })
      await mock.open('/')
      await expect(page.getByTestId('catalog-grid')).toBeVisible()
      await page.getByRole('textbox', { name: 'E-mail' }).scrollIntoViewIfNeeded()
      const overflow = await page.evaluate(() => {
        const main = document.getElementById('main')!
        return main.scrollWidth > main.clientWidth
      })
      expect(overflow).toBe(false)
    })
  }

  // Known issue outside this slice: at 768px the site header (logo + 5 nav items +
  // "Ao vivo" + "Entrar") is wider than the viewport. Needs a header design decision.
  test.fixme('whole page has no horizontal overflow at 768px', async ({ page, mock }) => {
    await page.setViewportSize({ width: 768, height: 900 })
    await mock.open('/')
    await expect(page.getByTestId('catalog-grid')).toBeVisible()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    )
    expect(overflow).toBe(false)
  })
})

import { expect, test } from '../fixtures/mock'

/** Home hero (home-hero): copy, highlights carousel, CTA, realtime and degraded states. */

test.describe('hero', () => {
  test('copy and CTA render with the highlights carousel', async ({ page, mock }) => {
    await mock.open('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('link', { name: 'EXPLORAR', exact: true })).toBeVisible()
    await expect(page.getByTestId('hero-slide')).toHaveCount(3)
    await expect(page.locator('[data-testid="hero-slide"][data-active="true"]')).toHaveCount(1)
    await expect(
      page.locator('section[aria-labelledby="hero-title"]').getByRole('tab'),
    ).toHaveCount(3)
  })

  test('copy follows the viewport', async ({ page, mock, isMobile }) => {
    await mock.open('/')
    // The accessible name ignores the copy hidden for the other breakpoint.
    const name = isMobile ? 'SEJA DONO DA CULTURA DIGITAL' : 'SEJA DONO DO FUTURO DA ARTE DIGITAL'
    await expect(page.getByRole('heading', { level: 1, name, exact: true })).toBeVisible()
  })

  test('no horizontal overflow', async ({ page, mock }) => {
    await mock.open('/')
    await expect(page.getByTestId('hero-slide').first()).toBeAttached()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    )
    expect(overflow).toBe(false)
  })

  test('CTA scrolls to the catalog and focuses its title', async ({ page, mock }) => {
    await mock.open('/')
    await page.getByRole('link', { name: 'EXPLORAR', exact: true }).click()
    await expect(page.locator('#catalog-title')).toBeFocused()
    await expect(page.locator('#catalogo')).toBeInViewport()
  })

  test('keyboard: arrows move between dots and announce "Destaque N de M"', async ({
    page,
    mock,
  }) => {
    await mock.open('/')
    const first = page.getByRole('tab', { name: 'Destaque 1 de 3' })
    const second = page.getByRole('tab', { name: 'Destaque 2 de 3' })
    await first.focus()
    await page.keyboard.press('ArrowRight')
    await expect(second).toBeFocused()
    await expect(second).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByTestId('hero-slide').nth(1)).toHaveAttribute('data-active', 'true')
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('ArrowLeft')
    await expect(page.getByRole('tab', { name: 'Destaque 3 de 3' })).toBeFocused()
  })

  test('pause button stops and resumes the rotation', async ({ page, mock }) => {
    await mock.open('/')
    const pause = page.getByRole('button', { name: 'Pausar rotação dos destaques' })
    await pause.click()
    await expect(page.getByRole('button', { name: 'Retomar rotação dos destaques' })).toBeVisible()
  })

  test('autoplay advances after 6 s', async ({ page, mock }) => {
    await mock.open('/')
    await expect(page.getByTestId('hero-slide').nth(1)).toHaveAttribute('data-active', 'true', {
      timeout: 9_000,
    })
  })

  test('nft.updated updates the slide caption', async ({ page, mock }) => {
    await mock.open('/')
    await mock.waitForRealtime()
    const slide = page.locator('[data-testid="hero-slide"][data-nft-id="nft-001"]')
    await expect(slide).toBeAttached()
    await mock.updateNft('nft-001', [{ id: 'nft-001-standard', price: '0.123' }])
    await expect(slide.getByTestId('hero-price')).toHaveText('0.123')
  })
})

test.describe('hero (reduced motion)', () => {
  test.use({ reducedMotion: 'reduce' })

  test('no pause button and no rotation', async ({ page, mock }) => {
    await mock.open('/')
    await expect(page.getByTestId('hero-slide')).toHaveCount(3)
    await expect(page.getByRole('button', { name: /rotação dos destaques/ })).toHaveCount(0)
    await page.waitForTimeout(6_500)
    await expect(page.getByTestId('hero-slide').first()).toHaveAttribute('data-active', 'true')
  })
})

test.describe('hero (degraded)', () => {
  test('slow network: skeleton with aria-busy and no layout shift', async ({ page, mock }) => {
    await mock.open('/', 'slow-network')
    const skeleton = page.getByTestId('hero-skeleton')
    await expect(skeleton).toBeVisible()
    await expect(skeleton.locator('xpath=..')).toHaveAttribute('aria-busy', 'true')
    const before = await skeleton.boundingBox()
    await expect(page.getByTestId('hero-slide').first()).toBeAttached({ timeout: 10_000 })
    const after = await page.getByTestId('hero-slides').boundingBox()
    expect(after?.width).toBeCloseTo(before!.width, 0)
    expect(after?.height).toBeCloseTo(before!.height, 0)
  })

  test('empty catalog: copy and CTA stay, placeholder replaces the image', async ({
    page,
    mock,
  }) => {
    await mock.open('/', 'empty-catalog')
    await expect(page.getByTestId('hero-placeholder')).toBeVisible()
    await expect(page.getByRole('link', { name: 'EXPLORAR', exact: true })).toBeVisible()
    await expect(
      page.locator('section[aria-labelledby="hero-title"]').getByRole('tab'),
    ).toHaveCount(0)
  })

  test('server errors: placeholder, no error shown in the hero', async ({ page, mock }) => {
    await mock.open('/', 'server-errors')
    await expect(page.getByTestId('hero-placeholder')).toBeVisible({ timeout: 15_000 })
    await expect(page.getByRole('link', { name: 'EXPLORAR', exact: true })).toBeVisible()
    await expect(
      page.locator('section[aria-labelledby="hero-title"]').getByRole('tab'),
    ).toHaveCount(0)
  })
})

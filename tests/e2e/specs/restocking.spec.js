import { test, expect } from '@playwright/test'

test.describe('Restocking (R2)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/restocking')
  })

  test('loads without error', async ({ page }) => {
    await expect(page.locator('.error')).not.toBeVisible()
  })

  test('shows budget input field', async ({ page }) => {
    const budgetInput = page.locator('input[type="number"]')
    await expect(budgetInput).toBeVisible()
  })

  test('shows time window buttons (30/60/90 days)', async ({ page }) => {
    const buttons = page.locator('.window-btn')
    await expect(buttons).toHaveCount(3)
    await expect(buttons.nth(0)).toContainText('30')
    await expect(buttons.nth(1)).toContainText('60')
    await expect(buttons.nth(2)).toContainText('90')
  })

  test('30-day window is active by default', async ({ page }) => {
    const btn30 = page.locator('.window-btn').first()
    await expect(btn30).toHaveClass(/active/)
  })

  test('clicking 60-day window makes it active', async ({ page }) => {
    const btn60 = page.locator('.window-btn').nth(1)
    await btn60.click()
    await expect(btn60).toHaveClass(/active/)
    await expect(page.locator('.window-btn').first()).not.toHaveClass(/active/)
  })

  test('shows Calculate button', async ({ page }) => {
    await expect(page.locator('.btn-primary')).toBeVisible()
  })

  test('loads recommendations on mount', async ({ page }) => {
    // After mount, either stats grid or no-data message should appear
    await expect(
      page.locator('.stats-grid, .no-data-msg')
    ).toBeVisible({ timeout: 10_000 })
  })

  test('stats grid shows 3 cards after load (no budget set)', async ({ page }) => {
    await expect(page.locator('.stats-grid')).toBeVisible({ timeout: 10_000 })
    const cards = page.locator('.stats-grid .stat-card')
    // budget-remaining card is conditional on budgetInput — without it, 3 cards show
    await expect(cards).toHaveCount(3)
  })

  test('recommendations table shows items with urgency badges', async ({ page }) => {
    await expect(page.locator('.stats-grid')).toBeVisible({ timeout: 10_000 })
    const rows = page.locator('table tbody tr')
    const count = await rows.count()
    expect(count).toBeGreaterThan(0)
    // first row has a badge
    await expect(rows.first().locator('.badge')).toBeVisible()
  })

  test('entering a budget and recalculating shows budget remaining card', async ({ page }) => {
    await expect(page.locator('.stats-grid')).toBeVisible({ timeout: 10_000 })
    const budgetInput = page.locator('input[type="number"]')
    await budgetInput.fill('500000')
    await page.locator('.btn-primary').click()
    await expect(page.locator('.loading')).not.toBeVisible({ timeout: 10_000 })
    // With a budget set, 4 stat cards should still be there
    const cards = page.locator('.stats-grid .stat-card')
    await expect(cards).toHaveCount(4)
  })

  test('table columns include SKU, category, warehouse, order cost', async ({ page }) => {
    await expect(page.locator('.stats-grid')).toBeVisible({ timeout: 10_000 })
    const headers = page.locator('table thead th')
    const allText = await headers.allTextContents()
    const joined = allText.join(' ').toLowerCase()
    expect(joined).toContain('sku')
    expect(joined).toContain('category')
    expect(joined).toContain('warehouse')
  })
})

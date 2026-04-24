import { test, expect } from '@playwright/test'

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('loads without error', async ({ page }) => {
    await expect(page.locator('.error')).not.toBeVisible()
    await expect(page.locator('.loading')).not.toBeVisible()
  })

  test('shows KPI cards', async ({ page }) => {
    await expect(page.locator('.loading')).not.toBeVisible({ timeout: 10_000 })
    const kpiCards = page.locator('.kpi-card')
    const count = await kpiCards.count()
    expect(count).toBeGreaterThan(0)
    await expect(kpiCards.first()).toBeVisible()
  })

  test('KPI values are non-empty', async ({ page }) => {
    await expect(page.locator('.loading')).not.toBeVisible({ timeout: 10_000 })
    const kpiValues = page.locator('.kpi-value')
    const count = await kpiValues.count()
    expect(count).toBeGreaterThan(0)
    for (let i = 0; i < count; i++) {
      const text = await kpiValues.nth(i).textContent()
      expect(text?.trim()).not.toBe('')
    }
  })

  test('filter bar is visible', async ({ page }) => {
    await expect(page.locator('.filter-bar, [class*="filter"]').first()).toBeVisible()
  })
})

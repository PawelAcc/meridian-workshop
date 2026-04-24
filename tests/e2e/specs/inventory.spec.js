import { test, expect } from '@playwright/test'

test.describe('Inventory', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/inventory')
    await expect(page.locator('.loading')).not.toBeVisible({ timeout: 10_000 })
  })

  test('loads without error', async ({ page }) => {
    await expect(page.locator('.error')).not.toBeVisible()
  })

  test('shows inventory items in a table', async ({ page }) => {
    const rows = page.locator('table tbody tr')
    const count = await rows.count()
    expect(count).toBeGreaterThan(0)
  })

  test('table has SKU column', async ({ page }) => {
    const headers = page.locator('table thead th')
    const allText = await headers.allTextContents()
    expect(allText.join(' ').toLowerCase()).toContain('sku')
  })

  test('SKU values are visible and non-empty', async ({ page }) => {
    // SKU cells use monospace styling — grab first column after header
    const firstRow = page.locator('table tbody tr').first()
    const cells = firstRow.locator('td')
    const count = await cells.count()
    expect(count).toBeGreaterThan(0)
    const firstCellText = await cells.first().textContent()
    expect(firstCellText?.trim()).not.toBe('')
  })
})

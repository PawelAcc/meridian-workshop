import { test, expect } from '@playwright/test'

test.describe('Reports (R1)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/reports')
    // wait for data to load
    await expect(page.locator('.loading')).not.toBeVisible({ timeout: 10_000 })
  })

  test('loads without error', async ({ page }) => {
    await expect(page.locator('.error')).not.toBeVisible()
  })

  test('shows Quarterly Performance table', async ({ page }) => {
    const table = page.locator('table').first()
    await expect(table).toBeVisible()
    // header columns
    await expect(table.locator('th').first()).toContainText(/quarter/i)
  })

  test('quarterly table has rows with data', async ({ page }) => {
    const rows = page.locator('table').first().locator('tbody tr')
    const count = await rows.count()
    expect(count).toBeGreaterThan(0)
    // first cell in first row should look like Q1/Q2/Q3/Q4
    const firstCell = rows.first().locator('td').first()
    await expect(firstCell).toHaveText(/Q[1-4]-\d{4}/)
  })

  test('fulfillment rate badges are rendered', async ({ page }) => {
    const badges = page.locator('table').first().locator('.badge')
    await expect(badges.first()).toBeVisible()
    const text = await badges.first().textContent()
    expect(text).toMatch(/\d+(\.\d+)?%/)
  })

  test('shows Monthly Revenue Trend chart', async ({ page }) => {
    const chart = page.locator('.bar-chart')
    await expect(chart).toBeVisible()
    const bars = chart.locator('.bar')
    const count = await bars.count()
    expect(count).toBeGreaterThan(0)
  })

  test('bar chart labels are not empty', async ({ page }) => {
    const labels = page.locator('.bar-label')
    const count = await labels.count()
    expect(count).toBeGreaterThan(0)
    const firstLabel = await labels.first().textContent()
    expect(firstLabel?.trim()).not.toBe('')
  })

  test('shows Month-over-Month table', async ({ page }) => {
    const tables = page.locator('table')
    expect(await tables.count()).toBeGreaterThanOrEqual(2)
    // second table has month column
    await expect(tables.nth(1).locator('th').first()).toContainText(/month/i)
  })

  test('month-over-month rows show change values after first row', async ({ page }) => {
    const rows = page.locator('table').nth(1).locator('tbody tr')
    const count = await rows.count()
    expect(count).toBeGreaterThan(1)
    // second row should have a change value (not just '-')
    const changeCell = rows.nth(1).locator('td').nth(3)
    const text = await changeCell.textContent()
    expect(text?.trim()).not.toBe('')
  })

  test('summary stat cards show numeric values', async ({ page }) => {
    const statValues = page.locator('.stats-grid .stat-value')
    const count = await statValues.count()
    expect(count).toBe(4)
    for (let i = 0; i < count; i++) {
      const text = await statValues.nth(i).textContent()
      expect(text?.trim()).not.toBe('')
    }
  })

  test('total revenue stat contains a dollar sign', async ({ page }) => {
    const statValues = page.locator('.stats-grid .stat-value')
    const firstValue = await statValues.first().textContent()
    expect(firstValue).toContain('$')
  })
})

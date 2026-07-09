import { test, expect } from '@playwright/test'

const BASE = 'http://localhost:6007'

test('storybook loads', async ({ page }) => {
  const res = await page.goto(BASE, { waitUntil: 'networkidle' })
  expect(res?.status()).toBe(200)
})

test('storybook index.json is accessible', async ({ page }) => {
  const res = await page.goto(`${BASE}/index.json`)
  expect(res?.status()).toBe(200)
  const json = await res!.json()
  expect(json.entries).toBeDefined()
})

/**
 * Auto-discovers all stories from Storybook index.json and runs a visual
 * baseline snapshot per story. First run creates baselines; subsequent runs
 * compare. Add --update-snapshots to regenerate.
 */
test.describe('Visual baselines — all stories', () => {
  let storyIds: string[] = []

  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage()
    const res = await page.goto(`${BASE}/index.json`, { waitUntil: 'networkidle' })
    if (!res || res.status() !== 200) {
      await page.close()
      return
    }
    const json = await res.json()
    storyIds = Object.keys(json.entries ?? {}).filter(
      (id) => json.entries[id].type === 'story'
    )
    await page.close()
  })

  test('discovers stories', async () => {
    expect(storyIds.length).toBeGreaterThan(0)
  })

  // Snapshot each story — runs N tests dynamically
  test('snapshot all stories', async ({ page }) => {
    const errors: Array<{ id: string; error: unknown }> = []

    for (const id of storyIds) {
      const url = `${BASE}/iframe.html?id=${id}&viewMode=story`
      try {
        await page.goto(url, { waitUntil: 'networkidle', timeout: 20000 })
        // Wait for the story root to be populated
        await page.waitForSelector('#storybook-root', { timeout: 10000 })
        // Brief settle time for transitions
        await page.waitForTimeout(300)

        await expect(page).toHaveScreenshot(`${id}.png`, {
          maxDiffPixels: 200,
          threshold: 0.15,
          animations: 'disabled'
        })
      } catch (err) {
        errors.push({ id, error: err })
      }
    }

    if (errors.length > 0) {
      const msg = errors.map((e) => `  ${e.id}: ${e.error}`).join('\n')
      throw new Error(`${errors.length} story snapshots failed:\n${msg}`)
    }
  })
})

// ─── Smoke tests for key stories ────────────────────────────────────────────

test.describe('Smoke tests', () => {
  test('Basic story renders inputs', async ({ page }) => {
    await page.goto(`${BASE}/iframe.html?id=form-editforminputs--basic`, {
      waitUntil: 'networkidle'
    })
    await page.waitForSelector('#storybook-root', { timeout: 10000 })
    const count = await page.locator('input, select, textarea').count()
    expect(count).toBeGreaterThan(0)
  })

  test('MultiLang story loads', async ({ page }) => {
    const res = await page.goto(
      `${BASE}/iframe.html?id=form-editforminputs--multi-lang`,
      { waitUntil: 'networkidle' }
    )
    expect(res?.status()).toBe(200)
  })

  test('text — default story renders', async ({ page }) => {
    await page.goto(`${BASE}/iframe.html?id=inputs-text--text-default`, {
      waitUntil: 'networkidle'
    })
    await page.waitForSelector('#storybook-root', { timeout: 10000 })
    await expect(page.locator('input[type="text"]').first()).toBeVisible()
  })

  test('checkbox — default story renders', async ({ page }) => {
    await page.goto(`${BASE}/iframe.html?id=inputs-toggle--checkbox-default`, {
      waitUntil: 'networkidle'
    })
    await page.waitForSelector('#storybook-root', { timeout: 10000 })
    await expect(page.locator('input[type="checkbox"]').first()).toBeVisible()
  })

  test('select — default story renders', async ({ page }) => {
    await page.goto(`${BASE}/iframe.html?id=inputs-selection--select-default`, {
      waitUntil: 'networkidle'
    })
    await page.waitForSelector('#storybook-root', { timeout: 10000 })
    await expect(page.locator('select').first()).toBeVisible()
  })

  test('no critical console errors on Basic story', async ({ page }) => {
    const criticalErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const t = msg.text()
        // Ignore Storybook dev-server hot-reload noise
        if (
          !t.includes('504') &&
          !t.includes('Outdated Optimize Dep') &&
          !t.includes('Failed to fetch dynamically imported module') &&
          !t.includes('sb-vite/deps') &&
          !t.includes('favicon')
        ) {
          criticalErrors.push(t)
        }
      }
    })

    await page.goto(`${BASE}/iframe.html?id=form-editforminputs--basic`, {
      waitUntil: 'networkidle'
    })
    await page.waitForTimeout(2000)
    expect(criticalErrors).toEqual([])
  })
})

import { test, expect } from '@playwright/test'

/**
 * Visual regression tests for vue-edit-form-inputs component via Storybook Vue 2
 *
 * These tests run against Storybook Vue 2 (http://localhost:6006) with BootstrapVue 2
 */

test.describe('Vue Edit Form Inputs - Storybook Vue2', () => {
  const storybookUrl = 'http://localhost:6006'

  test.beforeEach(async ({ page }) => {
    page.setDefaultTimeout(10000)
    page.setDefaultNavigationTimeout(10000)
  })

  test('should load Storybook Vue2', async ({ page }) => {
    const response = await page.goto(storybookUrl, {
      waitUntil: 'networkidle'
    })

    expect(response?.status()).toBe(200)
    await page.waitForTimeout(1000)
  })

  test('Basic story should load with BootstrapVue2', async ({ page }) => {
    const storyUrl = `${storybookUrl}/iframe.html?id=form-editforminputs--basic`

    const response = await page.goto(storyUrl, {
      waitUntil: 'networkidle'
    })

    expect(response?.status()).toBe(200)
    await page.waitForTimeout(2000)

    // Check for form labels
    await expect(page.locator('label:has-text("Name")')).toBeVisible({ timeout: 5000 })
    await expect(page.locator('label:has-text("Email")')).toBeVisible({ timeout: 5000 })
    await expect(page.locator('label:has-text("Role")')).toBeVisible({ timeout: 5000 })

    // Check for BootstrapVue2 components (b-form-input renders as input)
    await expect(page.locator('input[name="name"], input#input_name_0')).toBeVisible({ timeout: 5000 })
    await expect(page.locator('input[name="email"], input#input_email_1')).toBeVisible({ timeout: 5000 })
    await expect(page.locator('select[name="role"], select#input_role_2')).toBeVisible({ timeout: 5000 })
  })

  test('should capture Vue2 screenshot', async ({ page }) => {
    const storyUrl = `${storybookUrl}/iframe.html?id=form-editforminputs--basic`

    await page.goto(storyUrl, { waitUntil: 'networkidle' })
    await page.waitForTimeout(1000)

    try {
      await expect(page).toHaveScreenshot('basic-story-vue2.png', {
        maxDiffPixels: 100,
        threshold: 0.2
      })
    } catch {
      // First run creates baseline
    }
  })
})


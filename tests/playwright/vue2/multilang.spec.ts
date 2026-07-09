/**
 * E2E tests for MultiLang functionality using Playwright
 *
 * Tests real user interactions:
 * 1. Language selectors are independent
 * 2. Data saves and loads correctly
 * 3. Console logs show correct behavior
 */

import { test, expect } from '@playwright/test';

// Assuming Storybook is running on localhost:6006
const STORYBOOK_URL = 'http://localhost:6006';

test.describe('MultiLang E2E Tests - Language Independence', () => {

  test.beforeEach(async ({ page }) => {
    // Navigate to TestForm story
    await page.goto(`${STORYBOOK_URL}/?path=/story/forms-testform--multilang-test`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
  });

  test('should keep language selectors independent', async ({ page }) => {
    // Find language selectors
    const productNameLangSelector = page.locator('[data-testid="product_name-lang-selector"]')
      .or(page.locator('label:has-text("Product Name")').locator('..').locator('select.language-selector').first());

    const productTitleLangSelector = page.locator('[data-testid="product_title-lang-selector"]')
      .or(page.locator('label:has-text("Product Title")').locator('..').locator('select.language-selector').first());

    // Set different languages
    await productNameLangSelector.selectOption('en');
    await page.waitForTimeout(300);

    await productTitleLangSelector.selectOption('uk');
    await page.waitForTimeout(300);

    // Verify they remain independent
    const nameValue = await productNameLangSelector.inputValue();
    const titleValue = await productTitleLangSelector.inputValue();

    expect(nameValue).toBe('en');
    expect(titleValue).toBe('uk');
  });

  test('should not affect other inputs when changing language', async ({ page }) => {
    const productNameLang = page.locator('label:has-text("Product Name")').locator('..').locator('select').first();
    const productTitleLang = page.locator('label:has-text("Product Title")').locator('..').locator('select').first();
    const categoryLang = page.locator('label:has-text("Category")').locator('..').locator('select').first();

    // Set initial languages
    await productNameLang.selectOption('en');
    await productTitleLang.selectOption('uk');
    await categoryLang.selectOption('ru');
    await page.waitForTimeout(500);

    // Change one
    await productNameLang.selectOption('ru');
    await page.waitForTimeout(300);

    // Others should remain
    expect(await productTitleLang.inputValue()).toBe('uk');
    expect(await categoryLang.inputValue()).toBe('ru');
  });
});

test.describe('MultiLang E2E Tests - Data Persistence', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto(`${STORYBOOK_URL}/?path=/story/forms-testform--multilang-test`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
  });

  test('should save data to correct language', async ({ page }) => {
    // Listen for console logs
    const consoleLogs = [];
    page.on('console', msg => {
      if (msg.text().includes('Saving value')) {
        consoleLogs.push(msg.text());
      }
    });

    // Find input
    const productNameInput = page.locator('label:has-text("Product Name")').locator('..').locator('input').first();
    const productNameLang = page.locator('label:has-text("Product Name")').locator('..').locator('select').first();

    // Select EN and enter text
    await productNameLang.selectOption('en');
    await page.waitForTimeout(200);
    await productNameInput.fill('English Product');
    await page.waitForTimeout(500);

    // Check console logs
    const relevantLogs = consoleLogs.filter(log => log.includes('English Product') && log.includes('lang: en'));
    expect(relevantLogs.length).toBeGreaterThan(0);
  });

  test('should load correct data when switching languages', async ({ page }) => {
    const productNameInput = page.locator('label:has-text("Product Name")').locator('..').locator('input').first();
    const productNameLang = page.locator('label:has-text("Product Name")').locator('..').locator('select').first();

    // Enter EN text
    await productNameLang.selectOption('en');
    await page.waitForTimeout(200);
    await productNameInput.fill('English Product');
    await page.waitForTimeout(300);

    // Switch to UK
    await productNameLang.selectOption('uk');
    await page.waitForTimeout(300);

    // Should be empty
    let inputValue = await productNameInput.inputValue();
    expect(inputValue).toBe('');

    // Enter UK text
    await productNameInput.fill('Український Товар');
    await page.waitForTimeout(300);

    // Switch back to EN
    await productNameLang.selectOption('en');
    await page.waitForTimeout(300);

    // Should show EN text
    inputValue = await productNameInput.inputValue();
    expect(inputValue).toBe('English Product');
  });

  test('should preserve all languages data', async ({ page }) => {
    const productNameInput = page.locator('label:has-text("Product Name")').locator('..').locator('input').first();
    const productNameLang = page.locator('label:has-text("Product Name")').locator('..').locator('select').first();

    // Enter text for each language
    const languages = [
      { code: 'en', text: 'Product' },
      { code: 'uk', text: 'Товар' },
      { code: 'ru', text: 'Товар' }
    ];

    for (const lang of languages) {
      await productNameLang.selectOption(lang.code);
      await page.waitForTimeout(200);
      await productNameInput.fill(lang.text);
      await page.waitForTimeout(200);
    }

    // Verify all languages preserved by switching back
    for (const lang of languages) {
      await productNameLang.selectOption(lang.code);
      await page.waitForTimeout(200);
      const value = await productNameInput.inputValue();
      expect(value).toBe(lang.text);
    }
  });
});

test.describe('MultiLang E2E Tests - Textarea', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto(`${STORYBOOK_URL}/?path=/story/forms-testform--multilang-test`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
  });

  test('should work with textarea multiLang', async ({ page }) => {
    const descTextarea = page.locator('label:has-text("Product Description")').locator('..').locator('textarea').first();
    const descLang = page.locator('label:has-text("Product Description")').locator('..').locator('select').first();

    // Enter EN
    await descLang.selectOption('en');
    await page.waitForTimeout(200);
    await descTextarea.fill('English description text');
    await page.waitForTimeout(300);

    // Enter UK
    await descLang.selectOption('uk');
    await page.waitForTimeout(200);
    await descTextarea.fill('Український опис');
    await page.waitForTimeout(300);

    // Back to EN
    await descLang.selectOption('en');
    await page.waitForTimeout(300);

    const value = await descTextarea.inputValue();
    expect(value).toBe('English description text');
  });
});

test.describe('MultiLang E2E Tests - Console Logging', () => {

  test('should log language changes', async ({ page }) => {
    await page.goto(`${STORYBOOK_URL}/?path=/story/forms-testform--multilang-test`);
    await page.waitForLoadState('networkidle');

    const consoleLogs = [];
    page.on('console', msg => {
      if (msg.text().includes('[EditFormInputs] Language changed') ||
          msg.text().includes('[BootstrapTextInput]') ||
          msg.text().includes('[TestForm]')) {
        consoleLogs.push(msg.text());
      }
    });

    const productNameLang = page.locator('label:has-text("Product Name")').locator('..').locator('select').first();

    await productNameLang.selectOption('uk');
    await page.waitForTimeout(500);

    // Should have logs
    expect(consoleLogs.length).toBeGreaterThan(0);

    const hasLanguageLog = consoleLogs.some(log =>
      log.includes('Language changed') && log.includes('product_name')
    );
    expect(hasLanguageLog).toBe(true);
  });

  test('should not show uiAdapter type check warnings', async ({ page }) => {
    await page.goto(`${STORYBOOK_URL}/?path=/story/forms-testform--multilang-test`);

    const warnings = [];
    const errors = [];

    // Collect all console messages before waiting
    page.on('console', msg => {
      const text = msg.text();
      if (msg.type() === 'warning') {
        warnings.push(text);
        console.log('[PLAYWRIGHT] Vue Warning:', text);
      }
      if (msg.type() === 'error') {
        errors.push(text);
        console.log('[PLAYWRIGHT] Vue Error:', text);
      }
    });

    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    // Filter for uiAdapter warnings
    const uiAdapterWarnings = warnings.filter(w => w.includes('uiAdapter') || w.includes('type check failed'));

    console.log('[PLAYWRIGHT] Total warnings:', warnings.length);
    console.log('[PLAYWRIGHT] uiAdapter warnings:', uiAdapterWarnings.length);
    if (uiAdapterWarnings.length > 0) {
      console.log('[PLAYWRIGHT] uiAdapter warning details:', uiAdapterWarnings);
    }

    // Should have no warnings about uiAdapter
    expect(uiAdapterWarnings.length).toBe(0);
  });
});

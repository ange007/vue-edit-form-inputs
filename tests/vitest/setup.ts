import { vi } from 'vitest'
// Import Vue first to ensure @vue/test-utils can access Vue.version
import * as Vue from 'vue'
import { version } from 'vue'

// Ensure Vue is available globally for @vue/test-utils
if (typeof globalThis !== 'undefined') {
  (globalThis as any).Vue = Vue
}

// Ensure vue-demi is properly initialized for Vue 3
if (!String(version).startsWith('3')) {
  console.warn('[Test Setup] Warning: vue-demi is not in Vue 3 mode')
}

// Setup global mocks
global.console = {
  ...console,
  error: vi.fn(console.error),
  warn: vi.fn(console.warn),
}

// Setup DOM environment
if (typeof window !== 'undefined') {
  // @ts-ignore
  window.matchMedia = window.matchMedia || function() {
    return {
      matches: false,
      addListener: function() {},
      removeListener: function() {}
    }
  }
}

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
global.localStorage = localStorageMock as any

// Mock sessionStorage
const sessionStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
global.sessionStorage = sessionStorageMock as any

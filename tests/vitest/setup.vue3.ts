import { vi } from 'vitest';
// Import Vue first to ensure @vue/test-utils can access Vue.version
import * as Vue from 'vue';
import { version } from 'vue';

// A monotonic Date.now(). The wall clock of the dev host (WSL2) steps by several seconds in both
// directions while the suite runs. Vue's event guard (`_vts <= invoker.attached`, runtime-dom) compares
// Date.now() readings, so after a forward step every listener attached in that window silently drops the
// events of the next several seconds: "typed, nothing emitted" flakes. performance.now() is monotonic.
// Installed before any fake-timer test: vitest restores the Date it finds, which is this one.
{
  const wallOrigin = Date.now() - performance.now();

  Date.now = () => Math.floor(wallOrigin + performance.now());
}

// Ensure Vue is available globally for @vue/test-utils
if (typeof globalThis !== 'undefined') {
  (globalThis as any).Vue = Vue;
}

if (!String(version).startsWith('3')) {
  console.warn('[Test Setup] Warning: Vue 3 is required');
}

// Setup global mocks
global.console = {
  ...console,
  error: vi.fn(console.error),
  warn: vi.fn(console.warn)
};

// Setup DOM environment
if (typeof window !== 'undefined') {
  // @ts-ignore
  window.matchMedia =
    window.matchMedia ||
    function () {
      return {
        matches: false,
        addListener: function () {},
        removeListener: function () {}
      };
    };
}

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
};
global.localStorage = localStorageMock as any;

// Mock sessionStorage
const sessionStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
};
global.sessionStorage = sessionStorageMock as any;

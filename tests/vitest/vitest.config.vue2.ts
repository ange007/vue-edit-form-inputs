/// <reference types="vitest" />
import { defineConfig } from 'vite'
import path from 'path'

// Vue 2.7 test suite — verifies pure-TS core modules work under Vue 2 semantics.
// SFC-mounting tests (unit/inputs, unit/components, unit/integration) run in Vue 3
// suite only; @vue/test-utils v2 API is incompatible with @vue/test-utils v1 (Vue 2).

export default defineConfig({
  // No Vue SFC plugin — only pure-TS files are included
  test: {
    name: 'vue2',
    root: path.resolve(__dirname),
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./setup.vue2.ts'],
    include: [
      'unit/core/**/*.{test,spec}.{js,ts}',
      'unit/composables/**/*.{test,spec}.{js,ts}',
      'unit/builders/**/*.{test,spec}.{js,ts}',
      'integration/vue2/**/*.{test,spec}.{js,ts}'
    ],
    exclude: ['node_modules', 'dist'],
    testTimeout: 10000,
    hookTimeout: 10000,
    threads: false,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      reportsDirectory: '../../coverage/vue2',
      include: ['../../src/**/*.{js,ts,vue}'],
      exclude: [
        '../../src/**/*.d.ts',
        '../../src/**/*.test.{js,ts}',
        '../../src/**/*.spec.{js,ts}',
        '../../src/**/index.ts',
        '../../src/**/*.stories.ts'
      ],
      // Coverage thresholds
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 70,
        statements: 80
      }
    }
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '../../src'),
      // Vue 2.7 compatibility
      'vue': path.resolve(__dirname, '../../node_modules/vue2'),
      'vue-demi': path.resolve(__dirname, '../../node_modules/vue-demi'),
      // Use test-utils v1.x for Vue 2
      '@vue/test-utils-vue2': path.resolve(__dirname, '../../node_modules/@vue/test-utils-vue2')
    }
  },
  // Define globals for Vue 2
  define: {
    'process.env.VUE_ENV': '"vue2"'
  }
})

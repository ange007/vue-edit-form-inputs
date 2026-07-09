/// <reference types="vitest" />
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  test: {
    name: 'vue3',
    root: path.resolve(__dirname),
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./setup.vue3.ts'],
    include: [
      'debug-test.ts',
      'unit/**/*.{test,spec}.{js,ts}',
      'integration/vue3/**/*.{test,spec}.{js,ts}'
    ],
    exclude: ['node_modules', 'dist'],
    testTimeout: 10000,
    hookTimeout: 10000,
    threads: false,
    deps: {
      inline: ['@vue/test-utils', 'vue']
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      reportsDirectory: '../../coverage/vue3',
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
      'vue-demi': path.resolve(__dirname, '../../node_modules/vue-demi'),
      'vue': path.resolve(__dirname, '../../node_modules/vue')
    }
  },
  optimizeDeps: {
    include: ['vue', 'lodash']
  }
})

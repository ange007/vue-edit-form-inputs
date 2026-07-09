/// <reference types="vitest" />
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      'vue-demi': path.resolve(__dirname, './node_modules/vue-demi'),
    }
  },
  server: {
    middlewareMode: true,
    hmr: {
      host: 'localhost',
      port: 6006,
    }
  },
  optimizeDeps: {
    include: ['vue', 'lodash'],
  },
  test: {
    environment: 'jsdom',
    globals: true
  }
});

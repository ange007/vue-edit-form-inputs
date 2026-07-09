import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  esbuild: {
    // Strip dev-only logs from production bundle. Keeps console.warn/error.
    pure: ['console.log', 'console.debug', 'console.info'],
  },
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'VueEditFormInputs',
      formats: ['es', 'cjs'],
      fileName: (format) => `vue-edit-form-inputs.${format}.js`,
    },
    cssCodeSplit: false,
    rollupOptions: {
      external: (id) => {
        if (id.startsWith('.') || id.startsWith('/') || id.startsWith('@/')) return false
        if (/^[a-zA-Z]:[\\/]/.test(id)) return false
        return true
      },
      output: {
        globals: {
          vue: 'Vue',
          'vue-demi': 'VueDemi',
          lodash: '_',
        },
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) return 'style.css'
          return 'assets/[name][extname]'
        },
      },
    },
  },
})

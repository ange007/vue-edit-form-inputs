import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

// The playground / public demo. `npm run dev` serves it; `npm run build:demo` writes a static copy to
// dist-demo/ (base './': the pages work under any path, nothing is fetched from the network).
export default defineConfig({
  root: __dirname,
  base: './',
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '../../src')
    }
  },
  server: {
    host: '0.0.0.0',
    port: 6006
  },
  build: {
    outDir: path.resolve(__dirname, '../../dist-demo'),
    emptyOutDir: true,
    // The framework chunks (Bootstrap, Vuetify; each loaded only when its adapter is chosen) are the big files.
    chunkSizeWarningLimit: 1200
  },
  optimizeDeps: {
    include: ['vue']
  }
});

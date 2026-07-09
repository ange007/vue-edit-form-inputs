import type { StorybookConfig } from '@storybook/vue3-vite'
import { mergeConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

/**
 * Stubs Vue SFC adapter files for optional UI libraries that are not installed
 * in the Storybook dev environment (bootstrap-vue-2, vuetify, element-plus …).
 * Uses virtual module pattern so @vitejs/plugin-vue never tries to parse the stub as SFC.
 * The stories always use adapter='native', so stubs are never rendered.
 */
function stubOptionalAdapters(): Plugin {
  const stubPatterns = [
    /adapters[\\/]bootstrap-vue\.vue/,        // bootstrap-vue-2 (Vue 2 syntax)
    /adapters[\\/]bootstrap-vue3\.vue/,       // bootstrap-vue-next (Vue 3)
    /adapters[\\/]bootstrap-vue-next\.vue/,   // bootstrap-vue-next (structure)
    /adapters[\\/]vuetify3?\.vue/,            // vuetify
    /adapters[\\/]element-plus\.vue/,
    /adapters[\\/]ant-design\.vue/,
    /adapters[\\/]primevue\.vue/,
  ]
  const VIRTUAL = '\0adapter-stub'
  const stubCode = `import { defineComponent } from 'vue'; export default defineComponent({ name: 'AdapterStub', template: '<span />' })`

  return {
    name: 'stub-optional-adapters',
    enforce: 'pre',
    resolveId(id, _importer) {
      if (stubPatterns.some((re) => re.test(id))) return VIRTUAL
    },
    load(id) {
      if (id === VIRTUAL) return stubCode
    }
  }
}

const config: StorybookConfig = {
  stories: [
    '../../src/**/*.stories.@(ts|js|mdx)',
    '!../../src/components/inputs/**/*.stories.*'
  ],
  addons: [
    '@storybook/addon-essentials',
    '@storybook/addon-interactions',
    '@storybook/addon-links'
  ],
  framework: {
    name: '@storybook/vue3-vite',
    options: {
      docgen: false
    }
  },
  core: {
    disableTelemetry: true
  },
  viteFinal: async (config) => {
    return mergeConfig(config, {
      plugins: [stubOptionalAdapters(), vue()],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '../../src')
        }
      },
      build: {
        rollupOptions: {
          // Adapter files import optional peer deps — externalize them so
          // Storybook can build without all UI-library packages installed.
          external: [
            'bootstrap-vue-next',
            'bootstrap-vue-2',
            'vuetify',
            'vuetify/components',
            'vuetify/directives',
            'element-plus',
            'ant-design-vue',
            'naive-ui',
            'primevue',
            'quill',
            'codemirror',
            'leaflet'
          ]
        }
      }
    })
  }
}

export default config


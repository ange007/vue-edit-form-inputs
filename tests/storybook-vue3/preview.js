import 'bootstrap/dist/css/bootstrap.css'
import { createApp } from 'vue'
import createBootstrapVue3Shim from '../../src/shims/bootstrap-vue3-shim'

export const parameters = {
  layout: 'padded',
  controls: {
    matchers: {
      color: /(background|color)$/i,
      date: /Date$/i,
    },
  },
}

export const decorators = [
  (story) => {
    // Register shim globally for Vue3 Storybook to replace BootstrapVue2 components
    const app = createApp({})
    app.use(createBootstrapVue3Shim())
    return {
      components: { story },
      template: '<story />'
    }
  }
]

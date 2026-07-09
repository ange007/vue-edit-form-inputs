import 'bootstrap/dist/css/bootstrap.css'
import Vue from 'vue'
import BootstrapVue from 'bootstrap-vue'

Vue.use(BootstrapVue)

export const parameters = {
  layout: 'padded',
  controls: {
    matchers: {
      color: /(background|color)$/i,
      date: /Date$/i,
    },
  },
}

// Global decorator to inject BootstrapVue2 adapter
export const decorators = [
  (story) => ({
    components: { story },
    template: '<story />'
  })
]


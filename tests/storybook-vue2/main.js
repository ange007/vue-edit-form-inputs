const path = require('path')
module.exports = {
  stories: [
    '../../src/**/*.stories.@(js|jsx|ts|tsx)',
    '../manual/**/*.stories.@(js|jsx|ts|tsx)'
  ],
  addons: [
    '@storybook/addon-links',
    '@storybook/addon-essentials',
  ],
  framework: {
    name: '@storybook/vue',
    options: {}
  },
  core: {
    disableTelemetry: true,
    builder: 'webpack5'
  },
  docs: {
    autodocs: true
  },
  webpackFinal: async (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': path.resolve(__dirname, '../../src'),
      'vue$': 'vue/dist/vue.esm.js'
    }
    config.resolve.extensions.push('.ts', '.tsx', '.vue')
    return config
  }
}

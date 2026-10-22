module.exports = {
  root: true,
  env: {
    browser: true,
    node: true
  },
  extends: [
    'plugin:vue/recommended',
    'plugin:@typescript-eslint/recommended'
  ],
  parser: 'vue-eslint-parser',
  parserOptions: {
    parser: '@typescript-eslint/parser',
    ecmaVersion: 2020,
    sourceType: 'module'
  },
  plugins: [
    'vue',
    '@typescript-eslint'
  ],
  overrides: [
    {
      // The bootstrap-vue **v2** adapters carry `@ts-nocheck`, and it is not laziness: `vue-tsc`'s
      // `GlobalComponents` augmentation is program-wide, so as soon as bootstrap-vue-next's types load
      // through the sibling v3 adapter, the bare `<b-form-*>` tags in these files get retyped against
      // incompatible v3 prop shapes. Each file says this above its directive. Removing the directive
      // breaks `npm run build:types` and changes nothing at runtime, so the rule is switched off here and
      // nowhere else - `--ext .ts,.vue` still enforces it across the rest of `src`.
      files: ['src/components/inputs/*/adapters/bootstrap-vue.vue'],
      rules: {
        '@typescript-eslint/ban-ts-comment': 'off'
      }
    },
  ],
  rules: {
    // Style — autofixable
    'semi': ['error', 'always'],
    'curly': ['error', 'all'],
    'brace-style': ['error', '1tbs', { allowSingleLine: false }],
    'padding-line-between-statements': [
      'error',
      { blankLine: 'always', prev: '*', next: 'return' },
      { blankLine: 'always', prev: ['const', 'let', 'var'], next: '*' },
      { blankLine: 'any', prev: ['const', 'let', 'var'], next: ['const', 'let', 'var'] },
      { blankLine: 'always', prev: 'block-like', next: '*' }
    ],
    'arrow-parens': ['error', 'as-needed'],
    'object-curly-spacing': ['error', 'always'],
    'comma-dangle': ['error', 'never'],
    'keyword-spacing': 'error',
    'space-before-blocks': 'error',
    'no-multiple-empty-lines': ['error', { max: 1, maxEOF: 0 }],
    'eol-last': ['error', 'always'],
    'no-trailing-spaces': 'error',

    // Semantic
    'eqeqeq': ['error', 'always', { null: 'ignore' }],
    'prefer-const': 'error',
    'no-var': 'error',

    // Vue + TS
    'vue/multi-word-component-names': 'off',
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/explicit-module-boundary-types': 'warn',
    '@typescript-eslint/ban-types': [
      'error',
      {
        types: {
          'object': {
            message: 'Use Record<string, unknown> instead',
            fixWith: 'Record<string, unknown>'
          },
          'Function': {
            message: 'Use a specific function type instead',
            fixWith: '() => void'
          }
        }
      }
    ],
    '@typescript-eslint/no-inferrable-types': 'error',
    '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    '@typescript-eslint/no-non-null-assertion': 'warn',
    'vue/order-in-components': 'warn',
    'vue/html-indent': ['error', 2],
    'vue/singleline-html-element-content-newline': 'off',
    'vue/max-attributes-per-line': ['error', {
      singleline: {
        max: 3
      },
      multiline: {
        max: 1
      }
    }],
    'vue/html-self-closing': ['error', {
      html: {
        void: 'always',
        normal: 'never',
        component: 'always'
      }
    }],
    'vue/component-name-in-template-casing': ['error', 'kebab-case']
  }
};
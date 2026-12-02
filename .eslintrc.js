// Code-quality rules only. Formatting (indentation, quotes, semicolons, wrapping, attribute layout)
// belongs to Prettier (.prettierrc.json); `prettier` comes last in `extends` and turns the
// conflicting stylistic rules off. Do not re-add stylistic rules below: rules here override `extends`.
module.exports = {
  root: true,
  env: {
    browser: true,
    node: true
  },
  extends: ['plugin:vue/recommended', 'plugin:@typescript-eslint/recommended', 'prettier'],
  parser: 'vue-eslint-parser',
  parserOptions: {
    parser: '@typescript-eslint/parser',
    ecmaVersion: 2020,
    sourceType: 'module'
  },
  plugins: ['vue', '@typescript-eslint'],
  rules: {
    // Options API for components, no <script setup>: see CONTRIBUTING.md "Code conventions"
    'vue/component-api-style': ['error', ['options', 'composition']],

    // Readability rules Prettier does not cover
    curly: ['error', 'all'],
    'padding-line-between-statements': [
      'error',
      { blankLine: 'always', prev: '*', next: 'return' },
      { blankLine: 'always', prev: ['const', 'let', 'var'], next: '*' },
      { blankLine: 'any', prev: ['const', 'let', 'var'], next: ['const', 'let', 'var'] },
      { blankLine: 'always', prev: 'block-like', next: '*' }
    ],

    // Semantic
    eqeqeq: ['error', 'always', { null: 'ignore' }],
    'prefer-const': 'error',
    'no-var': 'error',

    // Vue + TS
    'vue/multi-word-component-names': 'off',
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/explicit-module-boundary-types': 'warn',
    // No `fixWith`: `object` -> `Record<string, unknown>` is not equivalent (interfaces lack an index
    // signature, WeakMap keys must be objects), so `--fix` must not rewrite it silently
    '@typescript-eslint/ban-types': [
      'error',
      {
        types: {
          object: {
            message: 'Use Record<string, unknown> instead'
          },
          Function: {
            message: 'Use a specific function type instead'
          }
        }
      }
    ],
    '@typescript-eslint/no-inferrable-types': 'error',
    '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    '@typescript-eslint/no-non-null-assertion': 'warn',
    'vue/order-in-components': 'warn',
    'vue/component-name-in-template-casing': ['error', 'kebab-case'],
    // eslint-plugin-vue 7 ships the Vue 2 rule set: Vue 3 requires the key on a `<template v-for>`
    'vue/no-v-for-template-key': 'off'
  }
};

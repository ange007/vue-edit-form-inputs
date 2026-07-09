# Vue Edit Form Inputs - Complete Documentation

## Table of Contents

1. [Architecture](#architecture)
2. [Migration Guide](#migration-guide)
3. [Testing Guide](#testing-guide)
4. [Plugin Development](#plugin-development)

---

## Architecture

### Project Structure

```
src/
├── core/                           # Framework-agnostic logic (vue-demi)
│   ├── SchemaParser.js            # Parses schema into input objects
│   ├── SchemaBuilder.ts           # Fluent API for building schemas
│   ├── FormStore.ts               # Manages form data state
│   ├── ValidationEngine.ts        # Validation rules and engine
│   └── InputFactory.ts            # Creates input instances
├── adapters/                       # UI framework adapters
│   ├── base/
│   │   ├── UIAdapter.ts           # Base adapter interface
│   │   └── native.ts              # Default HTML5 adapter
│   ├── vue2/                      # Vue 2 adapters
│   │   ├── bootstrap-vue2.ts      # BootstrapVue 2 adapter
│   │   ├── vuetify2.ts            # Vuetify 2 adapter
│   │   └── tailwind2.ts           # Tailwind CSS for Vue 2
│   ├── vue3/                      # Vue 3 adapters
│   │   ├── bootstrap-vue3-shim.ts # Bootstrap Vue 3 shim (native + Bootstrap CSS)
│   │   └── tailwind3.ts           # Tailwind CSS for Vue 3
│   └── index.ts                   # Main registry - createAdapter()
├── shims/                         # Compatibility layers
│   └── bootstrap-vue3-shim.ts    # Native fallback for Vue3
└── components/
    └── EditFormInputs.vue        # Main component (uses adapters)
```

### UI Adapter System

#### Base Interface

```typescript
interface UIAdapter {
  name: string
  vueVersion: 2 | 3
  components: Record<string, Component | string>
  install?: (app: App) => void
  wrapFormGroup?: (slot: () => VNode, props: FormGroupProps) => VNode
}
```

#### Usage

```vue
<!-- Vue 3 with Bootstrap -->
<EditFormInputs
  v-model="formData"
  :schema="schema"
  ui-adapter="bootstrap-vue3-shim"
/>

<!-- Vue 2 with BootstrapVue -->
<EditFormInputs
  v-model="formData"
  :schema="schema"
  ui-adapter="bootstrapVue2"
/>
```

---

## Migration Guide

### From edit-form-inputs to vue-edit-form-inputs

#### Key Changes

| Aspect | Old | New |
|--------|-----|-----|
| Vue version | Vue 2 only | Vue 2 + Vue 3 |
| CSS Framework | BootstrapVue only | Bootstrap, Tailwind, Vuetify, Native |
| v-model | `:data` + `@update:data` | `v-model` (standard) |
| Schema type | `identifier` | `type` |
| Validation | `rules: ['required']` | `validation: [{ name: 'required' }]` |
| Plugins | Class-based | Vue components |

#### Quick Migration (Legacy Compatibility)

```typescript
// Old
import EditFormInputs from '@/components/edit-form-inputs/Index.vue'

// New (drop-in replacement)
import { EditFormInputs } from 'vue-edit-form-inputs'
```

`EditFormInputs` is an alias for `EditFormInputs` exported for backward compatibility.

#### Full Migration

```typescript
// Old
import EditFormInputs from '@/components/edit-form-inputs/Index.vue'

// New
import { EditFormInputs } from 'vue-edit-form-inputs'
```

#### Template Changes

```vue
<!-- Old -->
<edit-form-inputs
  :data="formData"
  :inputs="schema"
  @update:data="onUpdate"
/>

<!-- New -->
<EditFormInputs
  v-model="formData"
  :schema="schema"
  @update:modelValue="onUpdate"
/>
```

#### Schema Migration

```javascript
// Old format (still accepted by EditFormInputs)
{
  identifier: 'text',
  key: 'name',
  label: 'Name',
  rules: ['required', 'min:3']
}

// New format (recommended)
{
  type: 'text',
  key: 'name',
  label: 'Name',
  validation: [
    { name: 'required' },
    { name: 'min', params: [3] }
  ]
}
```

---

## Testing Guide

### Test Structure

```
tests/
├── vitest/                         # Unit & Integration tests
│   ├── unit/core/                  # Framework-agnostic tests
│   │   ├── SchemaParser.test.ts
│   │   ├── FormStore.test.ts
│   │   ├── ValidationEngine.test.ts
│   │   └── InputFactory.test.ts
│   └── integration/                # Vue-specific tests
│       ├── vue2/
│       │   └── EditFormInputs.test.ts
│       └── vue3/
│           ├── EditFormInputs.test.ts
│           └── EditFormInputs.comprehensive.test.ts
└── playwright/                     # Visual tests
    ├── vue2/
    │   └── storybook.spec.ts
    └── vue3/
        └── storybook.spec.ts
```

### Running Tests

#### All Tests

```bash
npm run test:all
```

#### Unit Tests (Vitest)

```bash
# Vue 3
npm run test:vitest:vue3

# Vue 2
npm run test:vitest:vue2

# Both
npm run test:vitest:all

# Watch mode
npm run test:vitest:watch
npm run test:vitest:watch:vue2
```

#### Visual Tests (Playwright)

**Important:** Start Storybook first!

```bash
# Terminal 1: Start Storybook
npm run storybook:vue3  # or storybook:vue2

# Terminal 2: Run tests
npm run test:playwright:vue3  # or test:playwright:vue2

# All visual tests
npm run test:playwright:all

# With UI
npm run test:playwright:ui

# Headed mode
npm run test:playwright:headed
```

#### Coverage

```bash
# Vue 3
npm run test:vitest:coverage

# Vue 2
npm run test:vitest:coverage:vue2
```

Reports: `coverage/vue3/` and `coverage/vue2/`

### Test Artifacts

All test artifacts are stored in subdirectories:

- `tests/playwright/test-results-vue2/`
- `tests/playwright/test-results-vue3/`
- `tests/playwright/playwright-report-vue2/`
- `tests/playwright/playwright-report-vue3/`
- `coverage/vue2/`
- `coverage/vue3/`

These are automatically excluded from Git (see `.gitignore`).

---

## Plugin Development

### Custom Input Plugin

```typescript
// MyCustomInput.vue
<template>
  <div class="custom-input">
    <label>{{ label }}</label>
    <input
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
      type="text"
    />
  </div>
</template>

<script>
export default {
  name: 'MyCustomInput',
  props: {
    modelValue: [String, Number],
    label: String
  }
}
</script>
```

### Register Plugin

```javascript
import { InputFactory } from 'vue-edit-form-inputs'
import MyCustomInput from './MyCustomInput.vue'

const inputFactory = new InputFactory()

inputFactory.registerInputType('myCustom', {
  component: MyCustomInput,
  schema: {
    type: 'myCustom',
    defaultValue: ''
  }
})
```

### Use in Schema

```javascript
const schema = [
  {
    type: 'myCustom',
    key: 'customField',
    label: 'Custom Field'
  }
]
```

---

## Advanced Usage

### Builder Pattern

```javascript
import { InputBuilder } from 'vue-edit-form-inputs'

const schema = [
  InputBuilder.text('name').setLabel('Full Name').required().minLen(3).toSchema(),
  InputBuilder.email('email').setLabel('Email Address').required().toSchema(),
  InputBuilder.select('role').setLabel('Role').setItems(['Admin', 'User']).toSchema(),
  InputBuilder.section('address').setLabel('Address').setInputs([
    InputBuilder.text('street').setLabel('Street').toSchema(),
    InputBuilder.text('city').setLabel('City').toSchema(),
    InputBuilder.text('zip').setLabel('ZIP Code').toSchema(),
  ]).toSchema()
]
```

### Conditional Fields

```javascript
const schema = [
  {
    type: 'checkbox',
    key: 'hasAddress',
    label: 'I have an address'
  },
  {
    type: 'text',
    key: 'address',
    label: 'Address',
    condition: {
      field: 'hasAddress',
      operator: 'equals',
      value: true
    }
  }
]
```

### Multi-language Support

```javascript
const schema = [
  {
    type: 'text',
    key: 'title',
    label: {
      en: 'Title',
      uk: 'Заголовок',
      ru: 'Заголовок'
    },
    placeholder: {
      en: 'Enter title',
      uk: 'Введіть заголовок',
      ru: 'Введите заголовок'
    }
  }
]
```

---

## Best Practices

1. **Use TypeScript** for schema definitions
2. **Use SchemaBuilder** for complex forms
3. **Keep adapters separate** - don't mix Vue 2/3 code
4. **Test both Vue versions** if using shared components
5. **Use watch mode** during development
6. **Run visual tests** before committing
7. **Check coverage** to ensure adequate testing

---

## Troubleshooting

### Cannot find module errors

```bash
npm install
```

### Playwright can't connect to Storybook

Ensure Storybook is running:

```bash
npm run storybook:vue3  # Port 6007
npm run storybook:vue2  # Port 6006
```

### Vue 2 tests failing

Install Vue 2 test dependencies:

```bash
npm install --save-dev @vue/test-utils@^1.3.6
```

### Build artifacts in wrong location

Check configurations:
- `playwright.vue2.config.ts` - outputDir
- `playwright.vue3.config.ts` - outputDir
- `.storybook-vue2/package.json` - build-storybook output
- `.storybook-vue3/package.json` - build-storybook output

---

**Last Updated**: 2026-02-03  
**Version**: 0.2.0  
**Location**: `docs/DOCS.md`

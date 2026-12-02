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
├── core/                           # Framework-agnostic logic
│   ├── SchemaParser.ts            # Parses schema into input objects
│   ├── SchemaBuilder.ts           # Fluent API for building schemas
│   ├── FormStore.ts               # Manages form data state
│   ├── ValidationEngine.ts        # Validation rules and engine
│   └── InputFactory.ts            # Creates input instances
├── adapters/                       # UI framework adapters
│   ├── base/
│   │   ├── UIAdapter.ts           # Base adapter interface
│   │   └── native.ts              # Default HTML5 adapter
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
  vueVersion: 3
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
```

---

## Migration Guide

### From edit-form-inputs to vue-edit-form-inputs

#### Key Changes

| Aspect | Old | New |
|--------|-----|-----|
| Vue version | Vue 2 only | Vue 3 only |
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
└── vitest/                         # Unit & integration tests (Vitest + jsdom)
    ├── unit/                       # core, builders, composables, adapters, inputs, theming, ...
    ├── integration/vue3/           # whole-form mounts
    ├── helpers/                    # mountForm, mountInput, waitFor, vuetify
    └── setup.vue3.ts
```

### Running Tests

The scripts in `package.json` are the only entry points:

```bash
npm test               # the Vue 3 unit suite (same as test:vue3)
npm run test:vue3      # Vue 3 suite (tests/vitest/vitest.config.vue3.ts) - mounts the components
npm run test:watch     # Vue 3 suite in watch mode
npm run test:coverage  # Vue 3 coverage, report in coverage/vue3/
npm run lint           # eslint over src/
npm run typecheck      # vue-tsc --noEmit
npm run build          # the library build (dist/) and the declarations (dist/types/)
npm run check:package  # the tarball check (after a build)
npm run verify         # all of the above, in the order a release runs them
npm run smoke:consumer # pack, install into a scratch Vue 3 strict-TS project, import, type-check, build
```

For manual checks run the demo: `npm run dev` (`examples/playground`).

### Test Artifacts

Coverage is written to `coverage/vue3/` (excluded from Git, see `.gitignore`).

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
      uk: 'Title',
      ru: 'Title'
    },
    placeholder: {
      en: 'Enter title',
      uk: 'Enter title',
      ru: 'Enter title'
    }
  }
]
```

Labels, placeholders, `helpText`, `description` and option texts given as a language map (as above) are resolved to one
string in a single place that every adapter goes through. Order: the form `locale` (the UI language; the one that also
drives the validation messages, and empty `locale` follows the content language), then the current content language, then
`en`, then the first non-empty value of the map. A language the map lacks falls back, it never renders `[object Object]`,
and a `locale` change on a mounted form updates the texts. Field values (`multi_lang`) are a separate matter: see the README.

---

## Best Practices

1. **Use TypeScript** for schema definitions
2. **Use SchemaBuilder** for complex forms
3. **Keep adapters separate** - one UI framework per adapter
4. **Use watch mode** during development
5. **Run visual tests** before committing
6. **Check coverage** to ensure adequate testing

---

## Troubleshooting

### Cannot find module errors

```bash
npm install
```

---

**Last Updated**: 2026-02-03  
**Version**: 0.2.0  
**Location**: `docs/DOCS.md`

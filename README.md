# vue-edit-form-inputs

A Vue 2/3 compatible form input library with TypeScript support, adapter-based UI framework integration, and a fluent builder API.

## Features

- **Vue 2/3 Compatibility** — Works with Vue 2.7+ and Vue 3.x via vue-demi
- **14 Input Types** — text, email, password, number, textarea, select, checkbox, range, date, datetime, time, color, file, rich-text
- **6 Structure Components** — section, columns, tabs, multilang-section, list, switch-section
- **Multiple UI Adapters** — Bootstrap Vue 2, Bootstrap Vue Next, Vuetify 2/3, Tailwind, native HTML5
- **Multi-language Support** — Built-in i18n per-field
- **Validation System** — Required, email, url, min/max, regex, and custom rules
- **Builder API** — Fluent `InputBuilder` for programmatic schema construction
- **Plugin System** — Register custom input components

## Installation

```bash
npm install vue-edit-form-inputs
```

## Quick Start

### Vue 3

```vue
<template>
  <EditFormInputs v-model="formData" :schema="schema" />
</template>

<script setup>
import { EditFormInputs } from 'vue-edit-form-inputs'
import { ref } from 'vue'

const formData = ref({ name: '', email: '' })

const schema = [
  { type: 'text', key: 'name', label: 'Name', rules: ['required'] },
  { type: 'email', key: 'email', label: 'Email', rules: ['required', 'email'] }
]
</script>
```

### Vue 2

```vue
<template>
  <EditFormInputs v-model="formData" :schema="schema" ui-adapter="bootstrap-vue-2" />
</template>

<script>
import { EditFormInputs } from 'vue-edit-form-inputs'

export default {
  components: { EditFormInputs },
  data() {
    return {
      formData: { name: '', email: '' },
      schema: [
        { type: 'text', key: 'name', label: 'Name' },
        { type: 'email', key: 'email', label: 'Email' }
      ]
    }
  }
}
</script>
```

## Builder API

```javascript
import { InputBuilder } from 'vue-edit-form-inputs'

const schema = [
  InputBuilder.text('name').setLabel('Name').required().toSchema(),
  InputBuilder.email('email').setLabel('Email').required().toSchema(),
  InputBuilder.select('role').setLabel('Role').setItems(['Admin', 'User']).toSchema(),
  InputBuilder.section('address').setLabel('Address').setInputs([
    InputBuilder.text('street').setLabel('Street').toSchema(),
    InputBuilder.text('city').setLabel('City').toSchema(),
  ]).toSchema()
]
```

## UI Adapters

| Adapter name | Framework | Vue version |
|---|---|---|
| `native` | HTML5 | 2 + 3 |
| `bootstrap-vue-2` | Bootstrap Vue 2 | 2 |
| `vuetify-2` | Vuetify 2 | 2 |
| `tailwind` | Tailwind CSS | 2 |
| `bootstrap-vue-next` | Bootstrap Vue Next | 3 |
| `vuetify-3` | Vuetify 3 | 3 |
| `tailwind` | Tailwind CSS | 3 |

```vue
<EditFormInputs v-model="data" :schema="schema" ui-adapter="bootstrap-vue-2" />
```

## Data Modes

### Flatten mode (default)

All fields are stored at top level:

```javascript
// schema: [{ type: 'text', key: 'name' }, { type: 'text', key: 'email' }]
formData = { name: 'Alice', email: 'alice@example.com' }
```

### Structured mode

Sections create nested objects:

```javascript
// schema: [{ type: 'section', key: 'profile', inputs: [{ type: 'text', key: 'name' }] }]
formData = { profile: { name: 'Alice' } }
```

Enable with `:is-flatten="false"`.

## Multi-language Support

```javascript
const schema = [
  {
    type: 'text',
    key: 'title',
    label: 'Title',
    options: { multi_lang: true }
  }
]

// Data format:
formData = { title: { en: 'Hello', uk: 'Hello' } }
```

Wrap with `MultiLangSection` to let users switch active language in the UI.

## Migration from edit-form-inputs

```typescript
// Before
import EditFormInputs from '@/components/edit-form-inputs/Index.vue'

// After (drop-in replacement)
import { EditFormInputs } from 'vue-edit-form-inputs'

// After (full migration)
import { EditFormInputs } from 'vue-edit-form-inputs'
```

## Testing

```bash
# Vue 3 suite (default; also what `npx vitest run` picks up)
npm test

# Vue 2 suite
npm run test:vue2
```

Both suites are green. The Vue 3 config lives at
`tests/vitest/vitest.config.vue3.ts` and is the one aliased from the root
`vitest.config.ts`, so bare `npx vitest run` runs exactly what `npm test`
runs. The Vue 2 matrix requires `npm run test:vue2` because vitest can only
load one config per invocation.

## Project Structure

```
src/
├── adapters/          # UI framework adapters
├── builders/          # InputBuilder fluent API
├── components/        # EditFormInputs component + structure/input subcomponents
├── composables/       # useEditFormInputs, useUIAdapter
├── core/              # SchemaParser, FormStore, InputFactory, ValidationEngine
├── mixins/            # adapterMixin, baseInputMixin, baseStructureMixin
├── schemas/           # commonSchemas utility
├── types/             # TypeScript types and interfaces
└── utils/             # Helpers, dataFormatConverter, vue-compat
```

## License

MIT

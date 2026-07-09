# UI Adapters

This directory contains UI framework adapters for the vue-edit-form-inputs component.

## Structure

```
adapters/
├── base/                    # Base adapter interface and native implementation
│   ├── UIAdapter.ts        # TypeScript interface for all adapters
│   └── native.ts           # Native HTML5 adapter (framework-agnostic)
├── bootstrap/              # Bootstrap-specific adapters
│   └── vue3-shim.ts        # Bootstrap Vue 3 shim (native tags + Bootstrap CSS)
├── vue2/                   # Vue 2 adapters
│   ├── index.ts           # Exports: bootstrapVue2, vuetify2, tailwind2
│   ├── bootstrap-vue2.ts  # BootstrapVue 2 (b-form-*)
│   ├── vuetify2.ts        # Vuetify 2 (v-text-field, v-select, etc.)
│   └── tailwind2.ts       # Tailwind CSS for Vue 2
├── vue3/                   # Vue 3 adapters
│   ├── index.ts           # Exports: native, BootstrapVue3ShimAdapter, tailwind3
│   └── tailwind3.ts       # Tailwind CSS for Vue 3
├── _legacy/                # Old adapter implementations (for reference)
└── index.ts               # Main registry - createAdapter() function
```

## Available Adapters

### Vue 3
- `native` - Native HTML5 tags with basic classes
- `bootstrap-vue3-shim` - Bootstrap components via shim (default for Vue 3)
- `tailwind3` - Tailwind CSS styled components

### Vue 2
- `bootstrapVue2` - BootstrapVue 2 components (b-form-*)
- `vuetify2` - Vuetify 2 components (v-text-field, v-select, etc.)
- `tailwind2` - Tailwind CSS for Vue 2

## Usage

### Basic Usage

```typescript
import { createAdapter } from './adapters'

// Get adapter by name
const adapter = createAdapter('bootstrap-vue3-shim')

// Use in component
<EditFormInputs
  v-model="formData"
  :schema="schema"
  ui-adapter="bootstrap-vue3-shim"
/>
```

### Creating Custom Adapter

```typescript
import type { UIAdapter } from './adapters/base/UIAdapter'
import { h } from 'vue-demi'

export const MyCustomAdapter: UIAdapter = {
  name: 'my-custom',
  vueVersion: 3,
  components: {
    formGroup: 'div',
    text: 'input',
    select: 'select',
    checkbox: 'input',
    // ... other components
  },
  wrapFormGroup(slot, props) {
    return h('div', { class: 'my-form-group' }, [
      props.label ? h('label', {}, props.label) : null,
      slot(),
      props.description ? h('small', {}, props.description) : null
    ])
  }
}
```

## UIAdapter Interface

```typescript
interface UIAdapter {
  name: string                                    // Adapter name
  vueVersion: 2 | 3                              // Vue version
  components: Record<string, Component | string>  // Component mapping
  install?: (app: App) => void                   // Optional Vue plugin install
  wrapFormGroup?: (                              // Optional form group wrapper
    slot: () => VNode | VNode[],
    props: FormGroupProps
  ) => VNode | VNode[]
}
```

## Component Types

Adapters should provide components for these types:

- `formGroup` - Form group wrapper
- `text` - Text input
- `email` - Email input
- `password` - Password input
- `number` - Number input
- `textarea` - Textarea
- `select` - Select dropdown
- `checkbox` - Checkbox
- `radio` - Radio button
- `radioGroup` - Radio group
- `switch` - Switch/toggle
- `button` - Button
- `file` - File upload
- `date` - Date picker
- `time` - Time picker
- `range` - Range/slider

## Legacy Files

The `_legacy/` folder contains old adapter implementations that used a different API structure. These are kept for reference but should not be used in new code.

## Adding New Adapters

1. Create a new file in `vue2/` or `vue3/` directory
2. Implement the `UIAdapter` interface
3. Export the adapter from the appropriate `index.ts`
4. Test with Storybook and Playwright

Example:
```typescript
// src/adapters/vue3/my-framework.ts
import type { UIAdapter } from '../base/UIAdapter'

export function createMyFrameworkAdapter(): UIAdapter {
  return {
    name: 'my-framework',
    vueVersion: 3,
    components: {
      // ... component mappings
    }
  }
}

// src/adapters/vue3/index.ts
export { createMyFrameworkAdapter as myFramework } from './my-framework'

// Now available as: createAdapter('myFramework')
```

## Testing

Adapters are tested via:
- Unit tests (Vitest)
- Visual tests (Storybook + Playwright)
- Integration tests in real projects

See `tests/` directory for test examples.


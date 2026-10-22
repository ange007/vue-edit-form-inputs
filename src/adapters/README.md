# Bootstrap Adapters for vue-edit-form-inputs

> Automatic detection of the Bootstrap version and use of the corresponding CSS classes and component configuration

## Adapter Files

The adapters are located in `/src/adapters/`:

- **`bootstrap-detect.ts`** - Utilities for detecting the Bootstrap version
- **`bootstrap-vue.ts`** - Adapter for Bootstrap 5 (by default)
- **`bootstrap-vue-v4.ts`** - Adapter for Bootstrap 4
- **`bootstrap-adaptive.ts`** - Adaptive adapter (automatic version selection)
- **`index.ts`** - Adapter registry

## Quick Start

### Using the Adaptive Adapter (Recommended)

The adaptive adapter automatically detects the Bootstrap version and uses the corresponding classes:

```typescript
import { createAdapter } from '@/adapters'

// The adapter detects the Bootstrap version automatically
const adapter = createAdapter('bootstrap-adaptive')

// Or get it synchronously
import { getBootstrapAdapterSync } from '@/adapters/bootstrap-adaptive'
const adapter = getBootstrapAdapterSync()
```

### Explicit Version Selection

```typescript
import { createAdapter } from '@/adapters'

// Bootstrap 5 adapter
const adapter5 = createAdapter('bootstrap-vue')

// Bootstrap 4 adapter
const adapter4 = createAdapter('bootstrap-vue-v4')
```

### Version Detection

```typescript
import { detectBootstrapVersion } from '@/adapters/bootstrap-detect'

const version = detectBootstrapVersion() // 4 or 5
console.log(`Installed Bootstrap version: ${version}`)
```

## Differences Between Bootstrap 4 and 5

| Component | Bootstrap 4 | Bootstrap 5 |
|-----------|-----------|-----------|
| **Checkbox** | `custom-control custom-checkbox` | `form-check` |
| **Radio** | `custom-control custom-radio` | `form-check` |
| **Switch** | `custom-control custom-switch` | `form-switch` |
| **Range Input** | `custom-range` | `form-range` |
| **File Input** | `form-control-file` | `form-control` |
| **Grid system** | Compatible with BS5 | Compatible with BS4 |

## Adapter Architecture

### 1. Version Detector (`bootstrap-detect.ts`)

```typescript
// Detect the Bootstrap version
export function detectBootstrapVersion(): 4 | 5

// Get the CSS classes for a version
export const getBootstrapClasses = (version: 4 | 5): BootstrapClasses

// Check whether a class is valid for a version
export const isBootstrapClassValid = (className: string, version: 4 | 5): boolean
```

### 2. BS4 Adapter (`bootstrap-vue-v4.ts`)

Full component configuration for Bootstrap 4:

```typescript
export const bootstrapVueV4Adapter: UIAdapter = {
  name: 'bootstrap-vue-v4',
  version: '4.6.2',
  inputs: {
    text: { component: 'b-form-input', ... },
    checkbox: { component: 'b-form-checkbox', ... },
    switch: { /* custom-switch configuration */ },
    // ... other input types
  },
  layout: {
    form: { component: 'b-form' },
    row: { component: 'b-row' },
    // ... other layout configuration
  },
  buttons: { /* buttons configuration */ }
}
```

### 3. Adaptive Adapter (`bootstrap-adaptive.ts`)

Automatically picks the adapter based on the version:

```typescript
export function getBootstrapAdapterSync(): UIAdapter {
  const version = detectBootstrapVersion()
  return version === 4 
    ? bootstrapVueV4Adapter 
    : createBootstrapVueAdapter()
}
```

## Adapter Registration

All adapters are registered in `adapters/index.ts`:

```typescript
// Bootstrap 5
adapterRegistry.set('bootstrap-vue', {
  name: 'bootstrap-vue',
  create: createBootstrapVueAdapter,
  validate: () => { /* presence check */ },
  dependencies: ['bootstrap-vue', 'bootstrap']
})

// Bootstrap 4
adapterRegistry.set('bootstrap-vue-v4', {
  name: 'bootstrap-vue-v4',
  create: () => bootstrapVueV4Adapter,
  validate: () => { /* presence check */ },
  dependencies: ['bootstrap-vue', 'bootstrap']
})

// Adaptive
adapterRegistry.set('bootstrap-adaptive', {
  name: 'bootstrap-adaptive',
  create: getBootstrapAdapterSync,
  validate: () => { /* presence check */ },
  dependencies: ['bootstrap-vue', 'bootstrap']
})
```

## Adapter API

### UIAdapter Interface

```typescript
interface UIAdapter {
  name?: string                          // Adapter name
  version?: string                       // Bootstrap version
  inputs: InputAdapterConfig             // Configuration for the input components
  layout: LayoutAdapterConfig            // Configuration for the layout
  buttons: ButtonAdapterConfig           // Configuration for the buttons
  setup?: () => void                     // Initialization on load
  cleanup?: () => void                   // Cleanup on removal
  validateField?: (value, rules) => Promise<boolean>  // Field validation
  options?: {                            // Framework-specific options
    prefix?: string                      // Component prefix (B for Bootstrap)
    useWrapper?: boolean                 // Use a wrapper
    defaultProps?: Record<string, any>   // Props by default
    useValidationStates?: boolean        // Validation states
    validationStateProps?: {             // Options of the validation states
      state: boolean | null
      invalidFeedback?: string
      validFeedback?: string
      tooltip?: boolean
    }
  }
}
```

## Testing

### Checking the Detector

```typescript
import { detectBootstrapVersion } from '@/adapters/bootstrap-detect'

// In the browser console
const version = detectBootstrapVersion()
console.log(`Bootstrap version: ${version}`)  // 4 or 5
```

### Checking the Adapter

```typescript
import { getBootstrapAdapterSync } from '@/adapters/bootstrap-adaptive'

const adapter = getBootstrapAdapterSync()
console.log(`Adapter: ${adapter.name}`)
console.log(`Version: ${adapter.version}`)
console.log(`Input types:`, Object.keys(adapter.inputs))
console.log(`Layout components:`, Object.keys(adapter.layout))
```

## Development and Extension

### Adding a New Adapter

1. Create a new adapter file in `/src/adapters/`
2. Implement the `UIAdapter` interface
3. Export the adapter as a constant or a function
4. Register the adapter in `index.ts`
5. Update the `AdapterName` type

### Adding a Bootstrap 6+ Adapter

```typescript
// src/adapters/bootstrap-vue-v6.ts
export const bootstrapVueV6Adapter: UIAdapter = {
  name: 'bootstrap-vue-v6',
  version: '6.0.0',
  inputs: { /* configuration */ },
  layout: { /* configuration */ },
  buttons: { /* configuration */ }
}

// Update detectBootstrapVersion()
export function detectBootstrapVersion(): 4 | 5 | 6 {
  // add the logic for BS6
}
```

## Known Issues

- The adapter uses `require()` for the dynamic import, which may not work in some environments
- The adapter cache is global, so the version does not change during execution
- Some CSS classes may not work if Bootstrap is not fully loaded

## License

MIT

## Direct Links

- Bootstrap 4 Documentation: https://getbootstrap.com/docs/4.6/
- Bootstrap 5 Documentation: https://getbootstrap.com/docs/5.0/
- Bootstrap Vue: https://bootstrap-vue.org/

## Available Adapters
- bootstrap-vue (2/3)
- bootstrap-vue-v4
- bootstrap-adaptive
- tailwind (base styles via Tailwind utility classes)

# Vue Edit Form Inputs - Component Structure

## Architecture

All 14 input components have a **uniform structure**:

```
input-name/
├── index.vue           # Component (wrapper or based on BaseInput)
├── types.ts            # TypeScript types (extend BaseInputProps)
└── adapters/
    ├── bootstrap-vue.ts  # Props transformation function or component
    └── index.ts          # Re-export for convenient import
```

## 14 Input types

### 1. **Text Input** - `text/`
- **Usage**: `<TextInput v-model="value" />`
- **Based on**: BaseInput component (wrapper)
- **Adapter**: `transformBootstrapProps()` function

### 2. **Textarea Input** - `textarea/`
- **Usage**: `<TextareaInput v-model="value" />`
- **Structure**: Adapter-based
- **Component**: Uses `b-form-textarea`

### 3. **Checkbox Input** - `checkbox/`
- **Usage**: `<CheckboxInput v-model="value" />`
- **Based on**: BaseInput component (wrapper)
- **Functionality**: Single checkbox and checkbox group

### 4. **Select Input** - `select/`
- **Usage**: `<SelectInput v-model="value" :options="options" />`
- **Based on**: BaseInput component (wrapper)
- **Functionality**: Select with search, multiple, clearable

### 5. **Number Input** - `number/`
- **Usage**: `<NumberInput v-model="value" />`
- **Based on**: BaseInput component (wrapper)
- **Props**: min, max, step, precision

### 6. **Radio Input** - `radio/`
- **Usage**: `<RadioInput v-model="value" :options="options" />`
- **Structure**: Adapter-based
- **Component**: Uses `b-form-radio`

### 7. **Range Input** - `range/`
- **Usage**: `<RangeInput v-model="value" />`
- **Structure**: Adapter-based
- **Component**: Uses `b-form-input` type="range"

### 8. **Date Input** - `date/`
- **Usage**: `<DateInput v-model="value" />`
- **Structure**: Adapter-based
- **Component**: Date picker

### 9. **Time Input** - `time/`
- **Usage**: `<TimeInput v-model="value" />`
- **Structure**: Adapter-based
- **Component**: Time picker

### 10. **File Input** - `file/`
- **Usage**: `<FileInput v-model="value" />`
- **Structure**: Adapter-based
- **Props**: accept, multiple, capture

### 11. **Color Input** - `color/`
- **Usage**: `<ColorInput v-model="value" />`
- **Structure**: Adapter-based
- **Component**: Color picker

### 12. **Switch Input** - `switch/`
- **Usage**: `<SwitchInput v-model="value" />`
- **Structure**: Adapter-based
- **Component**: Toggle switch

### 13. **Tags Input** - `tags/`
- **Usage**: `<TagsInput v-model="value" />`
- **Structure**: Adapter-based
- **Component**: Tags editor

### 14. **Rich Text Input** - `rich-text/`
- **Usage**: `<RichTextInput v-model="value" />`
- **Structure**: Adapter-based
- **Component**: WYSIWYG editor

## Base Props - All components have these base props

```typescript
interface BaseInputProps {
  modelValue: any;
  adapter?: string;           // 'bootstrap' (default)
  label?: string;
  name?: string;
  id?: string;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  placeholder?: string;
  helpText?: string;
  errorMessage?: string;
  class?: string | string[] | Record<string, unknown>;
}
```

## Emits - Standard events

All components emit:
- `@update:modelValue` - when the value changes
- `@change` - when the value is confirmed
- `@input` - on input (some components)
- `@error` - on error (validation)

## Adapters

Each component has an adapter structure:

```typescript
// text/adapters/bootstrap-vue.ts - Transformation function
export function transformBootstrapProps(props: TextInputProps) {
  return { /* transformed props */ };
}

// radio/adapters/bootstrap-vue.ts - Adapter component
export default defineComponent({
  props: { /* props */ },
  setup(props) { /* logic */ }
});
```

## Usage rules

### Single values (Text, Number, Date, Time, File, Color, Switch, Textarea, Rich-Text)
```vue
<TextInput 
  v-model="text" 
  label="Name"
  placeholder="Enter name"
/>
```

### Multiple values with options (Select, Radio, Checkbox, Tags)
```vue
<SelectInput 
  v-model="selected"
  :options="[
    { value: 1, text: 'Option 1' },
    { value: 2, text: 'Option 2' }
  ]"
  multiple
/>
```

## Removed files

✅ All `composable.ts` files are removed - the logic was moved into the components  
✅ The `meta/` folder is removed - outdated since the first version  
✅ Shell scripts are removed - no longer needed  
✅ The old `bootstrap/` folders are removed - unified

## New import order

**Before:**
```typescript
import { transformBootstrapProps } from './adapters/bootstrap-vue';
```

**Now (optimized):**
```typescript
import { transformBootstrapProps } from './adapters';
```

## Structure check

Commands to check:
```bash
# View the structure of all components
ls -la inputs/*/

# View the adapters
ls -la inputs/*/adapters/

# View the types
ls -la inputs/*/types.ts

# Search for the old files
find inputs/ -name "composable.ts"  # Must be empty
find inputs/ -name "*.sh"           # Must be empty
```

## Component information

| Component | Type | Based on | Adapter |
|-----------|-----|-------------|---------|
| Text | String | BaseInput | transformBootstrapProps |
| Textarea | String | Adapter | BootstrapTextareaInput |
| Checkbox | Boolean/Array | BaseInput | transformBootstrapProps |
| Select | Any | BaseInput | transformBootstrapProps |
| Number | Number | BaseInput | transformBootstrapProps |
| Radio | Any | Adapter | BootstrapRadioInput |
| Range | Number | Adapter | BootstrapRangeInput |
| Date | String | Adapter | BootstrapDateInput |
| Time | String | Adapter | BootstrapTimeInput |
| File | File/String | Adapter | BootstrapFileInput |
| Color | String | Adapter | BootstrapColorInput |
| Switch | Boolean | Adapter | BootstrapSwitchInput |
| Tags | Array | Adapter | BootstrapTagsInput |
| Rich-Text | String | Adapter | BootstrapRichTextInput |

---

**Optimization date**: 10 November 2025  
**Structure**: ✅ Fully optimized and unified  
**Status**: Ready to use  

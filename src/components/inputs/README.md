# Vue Edit Form Inputs - Структура компонентів

## Архітектура

Всі 14 input компонентів мають **однорідну структуру**:

```
input-name/
├── index.vue           # Компонент (wrapper або базований на BaseInput)
├── types.ts            # TypeScript типи (розширюють BaseInputProps)
└── adapters/
    ├── bootstrap-vue.ts  # Функція трансформації пропсів або компонент
    └── index.ts          # Re-export для зручного імпорту
```

## 14 Input типів

### 1. **Text Input** - `text/`
- **Використання**: `<TextInput v-model="value" />`
- **Базований на**: BaseInput компонент (wrapper)
- **Адаптер**: `transformBootstrapProps()` функція

### 2. **Textarea Input** - `textarea/`
- **Використання**: `<TextareaInput v-model="value" />`
- **Структура**: Adapter-based
- **Компонент**: Використовує `b-form-textarea`

### 3. **Checkbox Input** - `checkbox/`
- **Використання**: `<CheckboxInput v-model="value" />`
- **Базований на**: BaseInput компонент (wrapper)
- **Функціональність**: Одиночний checkbox та checkbox group

### 4. **Select Input** - `select/`
- **Використання**: `<SelectInput v-model="value" :options="options" />`
- **Базований на**: BaseInput компонент (wrapper)
- **Функціональність**: Select з search, multiple, clearable

### 5. **Number Input** - `number/`
- **Використання**: `<NumberInput v-model="value" />`
- **Базований на**: BaseInput компонент (wrapper)
- **Props**: min, max, step, precision

### 6. **Radio Input** - `radio/`
- **Використання**: `<RadioInput v-model="value" :options="options" />`
- **Структура**: Adapter-based
- **Компонент**: Використовує `b-form-radio`

### 7. **Range Input** - `range/`
- **Використання**: `<RangeInput v-model="value" />`
- **Структура**: Adapter-based
- **Компонент**: Використовує `b-form-input` type="range"

### 8. **Date Input** - `date/`
- **Використання**: `<DateInput v-model="value" />`
- **Структура**: Adapter-based
- **Компонент**: Датапікер

### 9. **Time Input** - `time/`
- **Використання**: `<TimeInput v-model="value" />`
- **Структура**: Adapter-based
- **Компонент**: Тайм пікер

### 10. **File Input** - `file/`
- **Використання**: `<FileInput v-model="value" />`
- **Структура**: Adapter-based
- **Props**: accept, multiple, capture

### 11. **Color Input** - `color/`
- **Використання**: `<ColorInput v-model="value" />`
- **Структура**: Adapter-based
- **Компонент**: Color picker

### 12. **Switch Input** - `switch/`
- **Використання**: `<SwitchInput v-model="value" />`
- **Структура**: Adapter-based
- **Компонент**: Toggle switch

### 13. **Tags Input** - `tags/`
- **Використання**: `<TagsInput v-model="value" />`
- **Структура**: Adapter-based
- **Компонент**: Tags editor

### 14. **Rich Text Input** - `rich-text/`
- **Використання**: `<RichTextInput v-model="value" />`
- **Структура**: Adapter-based
- **Компонент**: WYSIWYG редактор

## Base Props - Усі компоненти мають ці базові пропси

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

## Emits - Стандартні events

Всі компоненти емітять:
- `@update:modelValue` - коли значення змінюється
- `@change` - coли значення підтверджено
- `@input` - при введенні (деякі компоненти)
- `@error` - при помилці (валідація)

## Адаптери

Кожен компонент має структуру адаптера:

```typescript
// text/adapters/bootstrap-vue.ts - Функція трансформації
export function transformBootstrapProps(props: TextInputProps) {
  return { /* трансформовані пропси */ };
}

// radio/adapters/bootstrap-vue.ts - Компонент адаптер
export default defineComponent({
  props: { /* пропси */ },
  setup(props) { /* логіка */ }
});
```

## Правила використання

### Одиничні значення (Text, Number, Date, Time, File, Color, Switch, Textarea, Rich-Text)
```vue
<TextInput 
  v-model="text" 
  label="Name"
  placeholder="Enter name"
/>
```

### Множинні значення з опціями (Select, Radio, Checkbox, Tags)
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

## Видалені файли

✅ Всі `composable.ts` файли видалені - логіка перенесена в компоненти  
✅ `meta/` папка видалена - застаріла з першої версії  
✅ Shell скрипти видалені - більше не потрібні  
✅ Старі `bootstrap/` папки видалені - уніфіковано

## Новий порядок імпортів

**Було:**
```typescript
import { transformBootstrapProps } from './adapters/bootstrap-vue';
```

**Тепер (оптимізовано):**
```typescript
import { transformBootstrapProps } from './adapters';
```

## Перевірка структури

Команди для перевірки:
```bash
# Переглянути структуру всіх компонентів
ls -la inputs/*/

# Переглянути адаптери
ls -la inputs/*/adapters/

# Переглянути типи
ls -la inputs/*/types.ts

# Шукати старі файли
find inputs/ -name "composable.ts"  # Має бути пусто
find inputs/ -name "*.sh"           # Має бути пусто
```

## Інформація про компоненти

| Компонент | Тип | Базований на | Адаптер |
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

**Дата оптимізації**: 10 листопада 2025 р.  
**Структура**: ✅ Повністю оптимізована і уніфікована  
**Статус**: Готово до використання  

# Bootstrap Адаптери для vue-edit-form-inputs

> Автоматичне визначення версії Bootstrap та використання відповідних CSS класів та конфіграції компонентів

## Файли Адаптерів

Адаптери розташовані в `/src/adapters/`:

- **`bootstrap-detect.ts`** - Утиліти для визначення версії Bootstrap
- **`bootstrap-vue.ts`** - Адаптер для Bootstrap 5 (за замовчуванням)
- **`bootstrap-vue-v4.ts`** - Адаптер для Bootstrap 4
- **`bootstrap-adaptive.ts`** - Адаптивний адаптер (автоматичний вибір версії)
- **`index.ts`** - Реєстр адаптерів

## Швидкий Старт

### Використання Адаптивного Адаптера (Рекомендовано)

Адаптивний адаптер автоматично визначає версію Bootstrap та використовує відповідні класи:

```typescript
import { createAdapter } from '@/adapters'

// Адаптер автоматично визначить версію Bootstrap
const adapter = createAdapter('bootstrap-adaptive')

// Або отримати синхронно
import { getBootstrapAdapterSync } from '@/adapters/bootstrap-adaptive'
const adapter = getBootstrapAdapterSync()
```

### Явний Вибір Версії

```typescript
import { createAdapter } from '@/adapters'

// Bootstrap 5 адаптер
const adapter5 = createAdapter('bootstrap-vue')

// Bootstrap 4 адаптер
const adapter4 = createAdapter('bootstrap-vue-v4')
```

### Визначення Версії

```typescript
import { detectBootstrapVersion } from '@/adapters/bootstrap-detect'

const version = detectBootstrapVersion() // 4 або 5
console.log(`Встановлена версія Bootstrap: ${version}`)
```

## Відмінності Bootstrap 4 vs 5

| Компонент | Bootstrap 4 | Bootstrap 5 |
|-----------|-----------|-----------|
| **Чекбокс** | `custom-control custom-checkbox` | `form-check` |
| **Радіо** | `custom-control custom-radio` | `form-check` |
| **Перемикач** | `custom-control custom-switch` | `form-switch` |
| **Range Input** | `custom-range` | `form-range` |
| **File Input** | `form-control-file` | `form-control` |
| **Гридова система** | Сумісна з BS5 | Сумісна з BS4 |

## Архітектура Адаптерів

### 1. Детектор Версії (`bootstrap-detect.ts`)

```typescript
// Визначення версії Bootstrap
export function detectBootstrapVersion(): 4 | 5

// Отримання CSS класів для версії
export const getBootstrapClasses = (version: 4 | 5): BootstrapClasses

// Перевірка чи є клас дійсним для версії
export const isBootstrapClassValid = (className: string, version: 4 | 5): boolean
```

### 2. BS4 Адаптер (`bootstrap-vue-v4.ts`)

Повна конфіграція компонентів для Bootstrap 4:

```typescript
export const bootstrapVueV4Adapter: UIAdapter = {
  name: 'bootstrap-vue-v4',
  version: '4.6.2',
  inputs: {
    text: { component: 'b-form-input', ... },
    checkbox: { component: 'b-form-checkbox', ... },
    switch: { /* custom-switch configuration */ },
    // ... інші типи input
  },
  layout: {
    form: { component: 'b-form' },
    row: { component: 'b-row' },
    // ... інша конфіграція макета
  },
  buttons: { /* конфіграція кнопок */ }
}
```

### 3. Адаптивний Адаптер (`bootstrap-adaptive.ts`)

Автоматично вибирає адаптер на основі версії:

```typescript
export function getBootstrapAdapterSync(): UIAdapter {
  const version = detectBootstrapVersion()
  return version === 4 
    ? bootstrapVueV4Adapter 
    : createBootstrapVueAdapter()
}
```

## Реєстрація Адаптерів

Все адаптери реєструються в `adapters/index.ts`:

```typescript
// Bootstrap 5
adapterRegistry.set('bootstrap-vue', {
  name: 'bootstrap-vue',
  create: createBootstrapVueAdapter,
  validate: () => { /* перевірка наявності */ },
  dependencies: ['bootstrap-vue', 'bootstrap']
})

// Bootstrap 4
adapterRegistry.set('bootstrap-vue-v4', {
  name: 'bootstrap-vue-v4',
  create: () => bootstrapVueV4Adapter,
  validate: () => { /* перевірка наявності */ },
  dependencies: ['bootstrap-vue', 'bootstrap']
})

// Адаптивний
adapterRegistry.set('bootstrap-adaptive', {
  name: 'bootstrap-adaptive',
  create: getBootstrapAdapterSync,
  validate: () => { /* перевірка наявності */ },
  dependencies: ['bootstrap-vue', 'bootstrap']
})
```

## API Адаптерів

### UIAdapter Інтерфейс

```typescript
interface UIAdapter {
  name?: string                          // Ім'я адаптера
  version?: string                       // Версія Bootstrap
  inputs: InputAdapterConfig             // Конфіградія для input компонентів
  layout: LayoutAdapterConfig            // Конфіградія для макета
  buttons: ButtonAdapterConfig           // Конфіградія для кнопок
  setup?: () => void                     // Ініціалізація при завантаженні
  cleanup?: () => void                   // Очищення при видаленні
  validateField?: (value, rules) => Promise<boolean>  // Валідація поля
  options?: {                            // Framework-специфічні опції
    prefix?: string                      // Префікс компоненту (B для Bootstrap)
    useWrapper?: boolean                 // Використовувати wrapper
    defaultProps?: Record<string, any>   // За замовчуванням props
    useValidationStates?: boolean        // Валідаційні стани
    validationStateProps?: {             // Опції валідаційних станів
      state: boolean | null
      invalidFeedback?: string
      validFeedback?: string
      tooltip?: boolean
    }
  }
}
```

## Тестування

### Перевірка Детектора

```typescript
import { detectBootstrapVersion } from '@/adapters/bootstrap-detect'

// В консолі браузера
const version = detectBootstrapVersion()
console.log(`Версія Bootstrap: ${version}`)  // 4 або 5
```

### Перевірка Адаптера

```typescript
import { getBootstrapAdapterSync } from '@/adapters/bootstrap-adaptive'

const adapter = getBootstrapAdapterSync()
console.log(`Адаптер: ${adapter.name}`)
console.log(`Версія: ${adapter.version}`)
console.log(`Input типи:`, Object.keys(adapter.inputs))
console.log(`Layout компоненти:`, Object.keys(adapter.layout))
```

## Розвиток та Розширення

### Додавання Нового Адаптера

1. Створити новий файл адаптера в `/src/adapters/`
2. Реалізувати інтерфейс `UIAdapter`
3. Експортувати адаптер як constant або функцію
4. Зареєструвати адаптер в `index.ts`
5. Оновити тип `AdapterName`

### Додавання Bootstrap 6+ Адаптера

```typescript
// src/adapters/bootstrap-vue-v6.ts
export const bootstrapVueV6Adapter: UIAdapter = {
  name: 'bootstrap-vue-v6',
  version: '6.0.0',
  inputs: { /* конфіградія */ },
  layout: { /* конфіградія */ },
  buttons: { /* конфіградія */ }
}

// Оновити detectBootstrapVersion()
export function detectBootstrapVersion(): 4 | 5 | 6 {
  // додати логіку для BS6
}
```

## Відомі Проблеми

- Адаптер використовує `require()` для динамічного імпорту, що може не працювати в деяких环境
- Кешування адаптера глобальне, тому версія не змінюється під час виконання
- Деякі CSS класи можуть не працювати якщо Bootstrap не повністю завантажений

## Лічензія

MIT

## Прямі Посилання

- Bootstrap 4 Документація: https://getbootstrap.com/docs/4.6/
- Bootstrap 5 Документація: https://getbootstrap.com/docs/5.0/
- Bootstrap Vue: https://bootstrap-vue.org/

## Доступні адаптери
- bootstrap-vue (2/3)
- bootstrap-vue-v4
- bootstrap-adaptive
- tailwind (base styles via Tailwind utility класами)

# 🎨 Native Input Styles

Стилі для нативних (HTML) адаптерів інпутів із підтримкою мультимовності.

## 📁 Структура файлів

```
styles/
├── _variables.scss           # Змінні та міксини
├── native-input.scss         # Стилі для text inputs
├── native-textarea.scss      # Стилі для textarea
├── language-selector.scss    # Стилі для селектора мови
└── custom-theme.example.scss # Приклад кастомізації
```

---

## 🚀 Використання

### Базове використання

Стилі автоматично підключаються в компонентах:

```vue
<!-- components/inputs/text/adapters/native.vue -->
<style src="../../../../styles/native-input.scss" lang="scss" scoped></style>
```

### Кастомізація кольорів

#### Варіант 1: Створити власний theme файл

```scss
// custom-theme.scss
$input-focus-border-color: #your-brand-color;
$input-border-radius: 0.5rem;

@import './variables';
@import './native-input';
```

#### Варіант 2: Перевизначити в компоненті

```vue
<style lang="scss">
$input-focus-border-color: #3b82f6;
@import '@/styles/native-input';
</style>
```

---

## 🎨 Доступні змінні

### Основні кольори

```scss
$input-bg: #fff;                    // Фон інпута
$input-color: #495057;               // Колір тексту
$input-border-color: #ced4da;        // Колір border
$input-disabled-bg: #e9ecef;         // Фон disabled інпута
```

### Focus стан

```scss
$input-focus-border-color: #80bdff; // Колір border при focus
$input-focus-box-shadow: ...;       // Box-shadow при focus
```

### Invalid/Error стан

```scss
$input-invalid-border-color: #dc3545;     // Колір border при помилці
$input-invalid-focus-box-shadow: ...;     // Box-shadow при помилці
```

### Розміри та відступи

```scss
$input-border-radius: 0.25rem;      // Заокруглення кутів
$input-padding-y: 0.375rem;          // Вертикальний padding
$input-padding-x: 0.75rem;           // Горизонтальний padding
$input-font-size: 1rem;              // Розмір шрифту
$input-line-height: 1.5;             // Висота рядка
```

### Language Selector

```scss
$lang-selector-min-width: 80px;     // Мінімальна ширина
$lang-selector-max-width: 120px;    // Максимальна ширина
```

### Transitions

```scss
$input-transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
```

---

## 🎯 Міксини

### form-control-base
Базові стилі для інпутів:

```scss
@include form-control-base;
```

### form-control-focus
Стилі для focus стану:

```scss
&:focus {
  @include form-control-focus;
}
```

### form-control-disabled
Стилі для disabled стану:

```scss
&:disabled {
  @include form-control-disabled;
}
```

### form-control-invalid
Стилі для invalid стану:

```scss
&.is-invalid {
  @include form-control-invalid;
}
```

### input-group-native
Input group для append/prepend селекторів:

```scss
@include input-group-native;
```

### spacing-utilities
Utility класи для відступів:

```scss
@include spacing-utilities;
// Додає класи: .mb-2, .mt-2
```

---

## 📝 Приклади кастомізації

### Dark Mode

```scss
$input-bg: #1f2937;
$input-color: #f9fafb;
$input-border-color: #374151;
$input-disabled-bg: #111827;
$input-focus-border-color: #60a5fa;

@import './variables';
@import './native-input';
```

### Material Design стиль

```scss
$input-border-radius: 4px;
$input-focus-border-color: #1976d2;
$input-focus-box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.2);

@import './variables';
@import './native-input';
```

### Мінімалістичний стиль

```scss
$input-border-color: transparent;
$input-bg: #f5f5f5;
$input-focus-border-color: #000000;
$input-border-radius: 0;
$input-focus-box-shadow: none;

@import './variables';
@import './native-input';
```

### Brand Colors

```scss
// Використання кольорів вашого бренду
$brand-primary: #your-color;

$input-focus-border-color: $brand-primary;
$input-focus-box-shadow: 0 0 0 3px rgba($brand-primary, 0.1);

@import './variables';
@import './native-input';
```

---

## 🔧 Створення власної теми

### Крок 1: Створіть файл теми

```scss
// theme-kontrl.scss

// Ваші кольори
$kontrl-primary: #0066cc;
$kontrl-text: #333333;
$kontrl-border: #d1d5db;
$kontrl-bg: #ffffff;

// Перевизначення змінних
$input-bg: $kontrl-bg;
$input-color: $kontrl-text;
$input-border-color: $kontrl-border;
$input-focus-border-color: $kontrl-primary;
$input-focus-box-shadow: 0 0 0 3px rgba($kontrl-primary, 0.15);

// Розміри
$input-border-radius: 0.375rem;
$input-padding-y: 0.5rem;
$input-padding-x: 0.875rem;

// Імпорт базових стилів
@import './variables';
@import './native-input';
@import './native-textarea';
@import './language-selector';
```

### Крок 2: Використайте в компонентах

```vue
<style src="../../../../styles/theme-kontrl.scss" lang="scss" scoped></style>
```

---

## 🎨 Класи та селектори

### Input класи

- `.form-control-native` - базовий клас для інпутів
- `.is-invalid` - клас для invalid стану
- `.input-group-native` - wrapper для інпута з селектором

### Language selector класи

- `.language-selector` - базовий клас
- `.language-selector-sm` - маленький розмір
- `.language-selector-md` - середній розмір
- `.language-selector-lg` - великий розмір
- `.language-selector-top` - позиція зверху
- `.language-selector-bottom` - позиція знизу
- `.language-selector-prepend` - позиція зліва
- `.language-selector-append` - позиція справа

### Utility класи

- `.mb-2` - margin-bottom: 0.5rem
- `.mt-2` - margin-top: 0.5rem

---

## 💡 Поради

### 1. Використання CSS змінних

Якщо ваш проект вже використовує CSS змінні:

```scss
$input-bg: var(--input-bg, #fff);
$input-color: var(--text-color, #495057);
```

### 2. Наслідування від Bootstrap

Якщо ви хочете щоб стилі збігалися з Bootstrap:

```scss
@import 'bootstrap/scss/functions';
@import 'bootstrap/scss/variables';

$input-bg: $input-bg;
$input-color: $input-color;
// і т.д.

@import './variables';
@import './native-input';
```

### 3. Responsive розміри

Додайте медіа запити для різних розмірів:

```scss
@media (max-width: 768px) {
  .form-control-native {
    font-size: 0.875rem;
    padding: 0.25rem 0.5rem;
  }
}
```

---

## 🐛 Troubleshooting

### Стилі не застосовуються

1. Перевірте що SCSS loader встановлений
2. Перевірте шлях до файлу стилів
3. Перевірте що `lang="scss"` присутній в тегу style

### Box-shadow закоментовані

Box-shadows закоментовані за замовчуванням щоб не конфліктувати з існуючими стилями проекту.

Щоб увімкнути:
```scss
$input-focus-box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
```

### Конфлікт з глобальними стилями

Використовуйте `scoped` в компонентах або підвищуйте специфічність:

```scss
.my-form {
  @import './native-input';
}
```

---

## 📚 Додаткові ресурси

- Дивіться `custom-theme.example.scss` для прикладів
- Перегляньте `_variables.scss` для всіх доступних опцій
- Документація SCSS: https://sass-lang.com/documentation

---

**Успішної кастомізації!** 🎨✨


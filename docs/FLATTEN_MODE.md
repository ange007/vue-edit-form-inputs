# 📋 Flatten Mode & useClearKey Option

## Огляд

Режим **Flatten** дозволяє зберігати дані структурних компонентів (Tabs, List, Section тощо) у плоскому форматі замість вкладених об'єктів.

Опція **useClearKey** контролює чи використовувати префікси для ключів у flatten режимі.

---

## 🎯 Режими роботи

### 1. Structured Mode (за замовчуванням)

Дані зберігаються як вкладені об'єкти:

```javascript
{
  "firstName": "John",
  "lastName": "Doe",
  "main": {
    "text": "Sample text",
    "description": "Description",
    "number": 42
  },
  "list": {
    "items": [...]
  }
}
```

**Використання:**
```vue
<edit-form-inputs
  v-model="formData"
  :schema="schema"
  :is-flatten="false"
/>
```

---

### 2. Flatten Mode з префіксами

Дані зберігаються плоско з префіксами (ім'я структури + крапка):

```javascript
{
  "firstName": "John",
  "lastName": "Doe",
  "main.text": "Sample text",
  "main.description": "Description",
  "main.number": 42,
  "list.items": [...]
}
```

**Використання:**
```vue
<edit-form-inputs
  v-model="formData"
  :schema="schema"
  :is-flatten="true"
  :options="{ useClearKey: false }"
/>
```

---

### 3. Flatten Mode без префіксів (useClearKey)

Дані зберігаються плоско БЕЗ префіксів:

```javascript
{
  "firstName": "John",
  "lastName": "Doe",
  "text": "Sample text",
  "description": "Description",
  "number": 42,
  "items": [...]
}
```

⚠️ **Увага:** При використанні `useClearKey` можливі конфлікти імен!

**Використання:**
```vue
<edit-form-inputs
  v-model="formData"
  :schema="schema"
  :is-flatten="true"
  :options="{ useClearKey: true }"
/>
```

---

## 📝 Приклади використання

### Приклад 1: Базове використання Flatten

```vue
<template>
  <edit-form-inputs
    v-model="formData"
    :schema="schema"
    :is-flatten="true"
  />
  
  <pre>{{ formData }}</pre>
</template>

<script>
export default {
  data() {
    return {
      formData: {},
      schema: [
        {
          type: 'tabs',
          inputs: [
            {
              key: 'main',
              label: 'Main Tab',
              inputs: [
                { key: 'text', type: 'text', label: 'Text' },
                { key: 'email', type: 'email', label: 'Email' }
              ]
            },
            {
              key: 'advanced',
              label: 'Advanced Tab',
              inputs: [
                { key: 'color', type: 'color', label: 'Color' },
                { key: 'range', type: 'range', label: 'Range' }
              ]
            }
          ]
        }
      ]
    }
  }
}
</script>
```

**Результат (Flatten з префіксами):**
```json
{
  "main.text": "Sample",
  "main.email": "test@example.com",
  "advanced.color": "#ff0000",
  "advanced.range": 50
}
```

---

### Приклад 2: useClearKey для спрощеної структури

```vue
<template>
  <div>
    <label>
      <input type="checkbox" v-model="useClearKey" />
      Use Clear Keys (без префіксів)
    </label>
    
    <edit-form-inputs
      v-model="formData"
      :schema="schema"
      :is-flatten="true"
      :options="{ useClearKey: useClearKey }"
    />
  </div>
</template>

<script>
export default {
  data() {
    return {
      useClearKey: false,
      formData: {}
    }
  }
}
</script>
```

**Результат (useClearKey = true):**
```json
{
  "text": "Sample",
  "email": "test@example.com",
  "color": "#ff0000",
  "range": 50
}
```

---

### Приклад 3: Виявлення конфліктів

Коли `useClearKey = true` і різні структури мають однакові ключі:

```javascript
schema: [
  {
    type: 'tabs',
    inputs: [
      {
        key: 'main',
        inputs: [
          { key: 'name', type: 'text' }  // ← "name"
        ]
      },
      {
        key: 'secondary',
        inputs: [
          { key: 'name', type: 'text' }  // ← "name" - ДУБЛІКАТ!
        ]
      }
    ]
  }
]
```

**Console Warning:**
```
[Tabs] ⚠️ Duplicate key detected: "name"
  Prefix: "secondary"
  Previous value: "John"
  New value: "Jane"
  The new value will overwrite the previous one.
```

---

## 🔧 API

### Props

#### `is-flatten`
- **Type:** `Boolean`
- **Default:** `false`
- **Description:** Вмикає flatten режим

#### `options.useClearKey`
- **Type:** `Boolean`
- **Default:** `false`
- **Description:** Використовувати чисті ключі без префіксів (тільки для flatten режиму)

---

## 🎨 Які компоненти підтримують?

### ✅ Підтримують flatten/useClearKey:
- **Tabs** - кожен таб як окремий namespace
- **List** - кожен item у списку
- **Section** - секції як namespace
- **MultiLangSection** - мультимовні секції
- **Columns** - колонки (якщо мають key)

### Використання через StructureComponentMixin:

Всі структурні компоненти мають доступ до методів:

```javascript
// У вашому структурному компоненті
methods: {
  onUpdate(data) {
    if (this.options.isFlatten) {
      // Flatten режим
      const flatData = this.flattenData(data, this.componentKey, this.currentData)
      this.$emit('update:modelValue', { ...this.currentData, ...flatData })
    } else {
      // Structured режим
      this.$emit('update:modelValue', { [this.componentKey]: data })
    }
  },
  
  getData() {
    if (this.options.isFlatten) {
      return this.unflattenData(this.componentKey, this.currentData)
    }
    return this.currentData[this.componentKey] || {}
  }
}
```

---

## ⚠️ Обмеження і застереження

### 1. Конфлікти імен з useClearKey

При `useClearKey = true` різні структури можуть мати однакові ключі:

```javascript
// ❌ ПРОБЛЕМА
{
  "text": "From Main Tab",    // Який це? Main чи Advanced?
  "text": "From Advanced Tab" // Перезапише попереднє значення
}

// ✅ РІШЕННЯ: використовуйте унікальні імена або useClearKey = false
{
  "main.text": "From Main Tab",
  "advanced.text": "From Advanced Tab"
}
```

### 2. Вкладені структури

При глибокій вкладеності (Tabs всередині Tabs):

```javascript
// useClearKey = false (безпечно)
{
  "outer.inner.text": "value"
}

// useClearKey = true (може бути конфлікт)
{
  "text": "value"  // З якого рівня вкладеності?
}
```

### 3. Масиви (List)

List завжди повертає масив, навіть у flatten режимі:

```javascript
// Flatten mode
{
  "list.items": [
    { "name": "Item 1" },
    { "name": "Item 2" }
  ]
}
```

---

## 💡 Коли використовувати

### ✅ Використовуйте Flatten Mode:

- **Форми для API** що очікує плоску структуру
- **Зберігання в БД** де кожне поле - окрема колонка
- **Спрощена валідація** на рівні окремих полів
- **Легша інтеграція** з backend системами

**Приклад:**
```javascript
// Backend очікує:
{
  "user_first_name": "John",
  "user_last_name": "Doe",
  "contact_email": "john@example.com",
  "contact_phone": "+123456789"
}

// Schema з flatten + useClearKey:
[
  {
    type: 'tabs',
    inputs: [
      {
        key: 'user',
        inputs: [
          { key: 'user_first_name', type: 'text' },
          { key: 'user_last_name', type: 'text' }
        ]
      },
      {
        key: 'contact',
        inputs: [
          { key: 'contact_email', type: 'email' },
          { key: 'contact_phone', type: 'tel' }
        ]
      }
    ]
  }
]
```

### ✅ Використовуйте useClearKey:

- **Немає конфліктів** між ключами різних структур
- **Backend API** очікує ключі без префіксів
- **Проста форма** без глибокої вкладеності

### ❌ НЕ використовуйте useClearKey:

- **Можливі конфлікти** імен між різними структурами
- **Глибока вкладеність** (Tabs всередині Tabs)
- **Потрібна чітка ієрархія** даних

---

## 🔍 Debugging

### Console логи

При `useClearKey = true` ви побачите:

```
[Tabs] Using clear keys (no prefix) for "main": ["text", "email", "number"]
```

При виявленні дублікату:

```
[Tabs] ⚠️ Duplicate key detected: "text"
  Prefix: "advanced"
  Previous value: "Old text"
  New value: "New text"
  The new value will overwrite the previous one.
```

### Як діагностувати проблеми:

1. **Відкрийте DevTools Console**
2. **Шукайте логи** `[Tabs]`, `[List]`, `[Section]`
3. **Перевірте warnings** про дублікати
4. **Подивіться JSON** у `v-model` чи правильно зберігаються дані

---

## 📚 Додаткові ресурси

- [EditFormInputs README](./README.md)
- [Structure Components Guide](./STRUCTURES.md)
- [Options Reference](./OPTIONS.md)

---

## ✨ Підсумок

| Режим | isFlatten | useClearKey | Формат ключів | Безпека |
|-------|-----------|-------------|---------------|---------|
| **Structured** | `false` | - | `main: { text: "..." }` | ✅ Безпечно |
| **Flatten** | `true` | `false` | `"main.text": "..."` | ✅ Безпечно |
| **Flatten Clear** | `true` | `true` | `"text": "..."` | ⚠️ Можливі конфлікти |

**Рекомендації:**
- За замовчуванням використовуйте **Structured** або **Flatten з префіксами**
- Використовуйте **useClearKey** тільки коли впевнені що немає конфліктів
- Завжди тестуйте з реальними даними
- Моніторте console на наявність warnings

---

*Оновлено: 2026-02-09*


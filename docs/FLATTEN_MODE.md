# 📋 Flatten Mode & useClearKey Option

## Overview

The **Flatten** mode allows storing the data of structure components (Tabs, List, Section, etc.) in a flat format instead of nested objects.

The **useClearKey** option controls whether to use prefixes for keys in flatten mode.

---

## 🎯 Working Modes

> **The default is Flatten mode (with prefixes).** `is-flatten` / `options.isFlatten` resolve to
> `true` — the same value in `defaultInstallOptions` (`src/install.ts`), the `resolveIsFlatten()`
> fallback in `useEditFormInputs`, and the `EditFormInputs` component. Structured mode is opt-in
> via `:is-flatten="false"`.

### 1. Flatten Mode with prefixes (default)

Data is stored flat with prefixes (structure name + dot):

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

**Usage:**
```vue
<edit-form-inputs
  v-model="formData"
  :schema="schema"
  :is-flatten="true"
  :options="{ useClearKey: false }"
/>
```

---

### 2. Flatten Mode without prefixes (useClearKey)

Data is stored flat WITHOUT prefixes:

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

⚠️ **Warning:** When using `useClearKey`, name conflicts are possible!

**Usage:**
```vue
<edit-form-inputs
  v-model="formData"
  :schema="schema"
  :is-flatten="true"
  :options="{ useClearKey: true }"
/>
```

---

### 3. Structured Mode (opt-in)

Data is stored as nested objects. This is **not** the default — enable it with `:is-flatten="false"`.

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

**Usage:**
```vue
<edit-form-inputs
  v-model="formData"
  :schema="schema"
  :is-flatten="false"
/>
```

---

## 📝 Usage Examples

### Example 1: Basic Flatten usage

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

**Result (Flatten with prefixes):**
```json
{
  "main.text": "Sample",
  "main.email": "test@example.com",
  "advanced.color": "#ff0000",
  "advanced.range": 50
}
```

---

### Example 2: useClearKey for a simplified structure

```vue
<template>
  <div>
    <label>
      <input type="checkbox" v-model="useClearKey" />
      Use Clear Keys (no prefixes)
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

**Result (useClearKey = true):**
```json
{
  "text": "Sample",
  "email": "test@example.com",
  "color": "#ff0000",
  "range": 50
}
```

---

### Example 3: Detecting conflicts

When `useClearKey = true` and different structures have identical keys:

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
          { key: 'name', type: 'text' }  // ← "name" - DUPLICATE!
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
- **Default:** `true` (Flatten mode is the default; the same value as `defaultInstallOptions` and the `resolveIsFlatten()` fallback)
- **Description:** Enables flatten mode. Pass `false` for Structured (nested) mode.

#### `options.useClearKey`
- **Type:** `Boolean`
- **Default:** `false`
- **Description:** Use clear keys without prefixes (flatten mode only)

---

## 🎨 Which components are supported?

### ✅ Support flatten/useClearKey:
- **Tabs** - each tab as a separate namespace
- **List** - each item in the list
- **Section** - sections as a namespace
- **MultiLangSection** - multilingual sections
- **Columns** - columns (if they have a key)

### Usage through StructureComponentMixin:

All structure components have access to these methods:

```javascript
// In your structure component
methods: {
  onUpdate(data) {
    if (this.options.isFlatten) {
      // Flatten mode
      const flatData = this.flattenData(data, this.componentKey, this.currentData)
      this.$emit('update:modelValue', { ...this.currentData, ...flatData })
    } else {
      // Structured mode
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

## ⚠️ Limitations and Caveats

### 1. Name conflicts with useClearKey

With `useClearKey = true` different structures may have identical keys:

```javascript
// ❌ PROBLEM
{
  "text": "From Main Tab",    // Which one is it? Main or Advanced?
  "text": "From Advanced Tab" // Will overwrite the previous value
}

// ✅ SOLUTION: use unique names or useClearKey = false
{
  "main.text": "From Main Tab",
  "advanced.text": "From Advanced Tab"
}
```

### 2. Nested structures

With deep nesting (Tabs inside Tabs):

```javascript
// useClearKey = false (safe)
{
  "outer.inner.text": "value"
}

// useClearKey = true (may conflict)
{
  "text": "value"  // From which nesting level?
}
```

### 3. Arrays (List)

List always returns an array, even in flatten mode:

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

## 💡 When to use

### ✅ Use Flatten Mode:

- **Forms for APIs** that expect a flat structure
- **Storage in a DB** where each field is a separate column
- **Simplified validation** at the level of individual fields
- **Easier integration** with backend systems

**Example:**
```javascript
// Backend expects:
{
  "user_first_name": "John",
  "user_last_name": "Doe",
  "contact_email": "john@example.com",
  "contact_phone": "+123456789"
}

// Schema with flatten + useClearKey:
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

### ✅ Use useClearKey:

- **No conflicts** between keys of different structures
- **Backend API** expects keys without prefixes
- **Simple form** without deep nesting

### ❌ Do NOT use useClearKey:

- **Possible name conflicts** between different structures
- **Deep nesting** (Tabs inside Tabs)
- **A clear data hierarchy** is needed

---

## 🔍 Debugging

### Console logs

With `useClearKey = true` you will see:

```
[Tabs] Using clear keys (no prefix) for "main": ["text", "email", "number"]
```

When a duplicate is detected:

```
[Tabs] ⚠️ Duplicate key detected: "text"
  Prefix: "advanced"
  Previous value: "Old text"
  New value: "New text"
  The new value will overwrite the previous one.
```

### How to diagnose problems:

1. **Open the DevTools Console**
2. **Look for logs** `[Tabs]`, `[List]`, `[Section]`
3. **Check warnings** about duplicates
4. **Inspect the JSON** in `v-model` to see whether the data is stored correctly

---

## 📚 Additional Resources

- [EditFormInputs README](./README.md)

---

## ✨ Summary

| Mode | isFlatten | useClearKey | Key format | Safety |
|-------|-----------|-------------|---------------|--------|
| **Flatten with prefixes (default)** | `true` | `false` | `"main.text": "..."` | ✅ Safe |
| **Flatten Clear** | `true` | `true` | `"text": "..."` | ⚠️ Possible conflicts |
| **Structured (opt-in)** | `false` | - | `main: { text: "..." }` | ✅ Safe |

**Recommendations:**
- By default use **Flatten with prefixes** (the default mode)
- Use **useClearKey** only when you are sure there are no conflicts
- Always test with real data
- Watch the console for warnings

---

*Updated: 2026-11-01*

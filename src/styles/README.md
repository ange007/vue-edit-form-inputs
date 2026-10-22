# 🎨 Native Input Styles

Styles for the native (HTML) input adapters with multilanguage support.

## 📁 File structure

```
styles/
├── _variables.scss           # Variables and mixins
├── native-input.scss         # Styles for text inputs
├── native-textarea.scss      # Styles for the textarea
├── language-selector.scss    # Styles for the language selector
└── custom-theme.example.scss # Customization example
```

---

## 🚀 Usage

### Basic usage

The styles are included automatically in the components:

```vue
<!-- components/inputs/text/adapters/native.vue -->
<style src="../../../../styles/native-input.scss" lang="scss" scoped></style>
```

### Color customization

#### Option 1: Create your own theme file

```scss
// custom-theme.scss
$input-focus-border-color: #your-brand-color;
$input-border-radius: 0.5rem;

@import './variables';
@import './native-input';
```

#### Option 2: Override in the component

```vue
<style lang="scss">
$input-focus-border-color: #3b82f6;
@import '@/styles/native-input';
</style>
```

---

## 🎨 Available variables

### Basic colors

```scss
$input-bg: #fff;                    // Input background
$input-color: #495057;               // Text color
$input-border-color: #ced4da;        // Border color
$input-disabled-bg: #e9ecef;         // Disabled input background
```

### Focus state

```scss
$input-focus-border-color: #80bdff; // Border color on focus
$input-focus-box-shadow: ...;       // Box-shadow on focus
```

### Invalid/Error state

```scss
$input-invalid-border-color: #dc3545;     // Border color on error
$input-invalid-focus-box-shadow: ...;     // Box-shadow on error
```

### Sizes and spacing

```scss
$input-border-radius: 0.25rem;      // Corner rounding
$input-padding-y: 0.375rem;          // Vertical padding
$input-padding-x: 0.75rem;           // Horizontal padding
$input-font-size: 1rem;              // Font size
$input-line-height: 1.5;             // Line height
```

### Language Selector

```scss
$lang-selector-min-width: 80px;     // Minimum width
$lang-selector-max-width: 120px;    // Maximum width
```

### Transitions

```scss
$input-transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
```

---

## 🎯 Mixins

### form-control-base
Basic styles for the inputs:

```scss
@include form-control-base;
```

### form-control-focus
Styles for the focus state:

```scss
&:focus {
  @include form-control-focus;
}
```

### form-control-disabled
Styles for the disabled state:

```scss
&:disabled {
  @include form-control-disabled;
}
```

### form-control-invalid
Styles for the invalid state:

```scss
&.is-invalid {
  @include form-control-invalid;
}
```

### input-group-native
Input group for the append/prepend selectors:

```scss
@include input-group-native;
```

### spacing-utilities
Utility classes for the spacing:

```scss
@include spacing-utilities;
// Adds the classes: .mb-2, .mt-2
```

---

## 📝 Customization examples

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

### Material Design style

```scss
$input-border-radius: 4px;
$input-focus-border-color: #1976d2;
$input-focus-box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.2);

@import './variables';
@import './native-input';
```

### Minimalist style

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
// Using the colors of your brand
$brand-primary: #your-color;

$input-focus-border-color: $brand-primary;
$input-focus-box-shadow: 0 0 0 3px rgba($brand-primary, 0.1);

@import './variables';
@import './native-input';
```

---

## 🔧 Creating your own theme

### Step 1: Create the theme file

```scss
// theme-kontrl.scss

// Your colors
$kontrl-primary: #0066cc;
$kontrl-text: #333333;
$kontrl-border: #d1d5db;
$kontrl-bg: #ffffff;

// Variable overrides
$input-bg: $kontrl-bg;
$input-color: $kontrl-text;
$input-border-color: $kontrl-border;
$input-focus-border-color: $kontrl-primary;
$input-focus-box-shadow: 0 0 0 3px rgba($kontrl-primary, 0.15);

// Sizes
$input-border-radius: 0.375rem;
$input-padding-y: 0.5rem;
$input-padding-x: 0.875rem;

// Import of the base styles
@import './variables';
@import './native-input';
@import './native-textarea';
@import './language-selector';
```

### Step 2: Use it in the components

```vue
<style src="../../../../styles/theme-kontrl.scss" lang="scss" scoped></style>
```

---

## 🎨 Classes and selectors

### Input classes

- `.form-control-native` - base class for the inputs
- `.is-invalid` - class for the invalid state
- `.input-group-native` - wrapper for an input with a selector

### Language selector classes

- `.language-selector` - base class
- `.language-selector-sm` - small size
- `.language-selector-md` - medium size
- `.language-selector-lg` - large size
- `.language-selector-top` - position on top
- `.language-selector-bottom` - position at the bottom
- `.language-selector-prepend` - position on the left
- `.language-selector-append` - position on the right

### Utility classes

- `.mb-2` - margin-bottom: 0.5rem
- `.mt-2` - margin-top: 0.5rem

---

## 💡 Tips

### 1. Using CSS variables

If your project already uses CSS variables:

```scss
$input-bg: var(--input-bg, #fff);
$input-color: var(--text-color, #495057);
```

### 2. Inheriting from Bootstrap

If you want the styles to match Bootstrap:

```scss
@import 'bootstrap/scss/functions';
@import 'bootstrap/scss/variables';

$input-bg: $input-bg;
$input-color: $input-color;
// etc.

@import './variables';
@import './native-input';
```

### 3. Responsive sizes

Add media queries for the different sizes:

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

### The styles are not applied

1. Check that the SCSS loader is installed
2. Check the path to the styles file
3. Check that `lang="scss"` is present in the style tag

### Box-shadows are commented out

The box-shadows are commented out by default so as not to conflict with the existing styles of the project.

To enable them:
```scss
$input-focus-box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
```

### Conflict with global styles

Use `scoped` in the components or increase the specificity:

```scss
.my-form {
  @import './native-input';
}
```

---

## 📚 Additional resources

- See `custom-theme.example.scss` for the examples
- Browse `_variables.scss` for all the available options
- SCSS documentation: https://sass-lang.com/documentation

---

**Happy customizing!** 🎨✨


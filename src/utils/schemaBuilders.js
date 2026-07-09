/**
 * Schema Builder Utilities
 *
 * This module provides reusable functions for creating common form input schemas.
 * These builders help eliminate duplicate schema definitions across the project.
 */

// ==========================================
// BASIC INPUT BUILDERS
// ==========================================

/**
 * Creates a text input schema
 * @param {string} key - Input key
 * @param {string} label - Input label
 * @param {string} value - Default value
 * @param {object} options - Additional options
 * @returns {object} Text input schema
 */
export const createTextInput = (key, label, value = '', options = {}) => ({
  type: 'text',
  key,
  label,
  value,
  ...options
});

/**
 * Creates a number input schema
 * @param {string} key - Input key
 * @param {string} label - Input label
 * @param {number} value - Default value
 * @param {object} options - Additional options
 * @returns {object} Number input schema
 */
export const createNumberInput = (key, label, value = 0, options = {}) => ({
  type: 'number',
  key,
  label,
  value,
  ...options
});

/**
 * Creates a checkbox input schema
 * @param {string} key - Input key
 * @param {string} label - Input label
 * @param {boolean} value - Default value
 * @param {object} options - Additional options
 * @returns {object} Checkbox input schema
 */
export const createCheckboxInput = (key, label, value = false, options = {}) => ({
  type: 'checkbox',
  key,
  label,
  value,
  ...options
});

/**
 * Creates a select input schema
 * @param {string} key - Input key
 * @param {string} label - Input label
 * @param {array} items - Select options
 * @param {any} value - Default value
 * @param {object} options - Additional options
 * @returns {object} Select input schema
 */
export const createSelectInput = (key, label, items, value = null, options = {}) => ({
  type: 'select',
  key,
  label,
  value,
  options: {
    items,
    ...options
  }
});

/**
 * Creates a textarea input schema
 * @param {string} key - Input key
 * @param {string} label - Input label
 * @param {string} value - Default value
 * @param {object} options - Additional options
 * @returns {object} Textarea input schema
 */
export const createTextareaInput = (key, label, value = '', options = {}) => ({
  type: 'textarea',
  key,
  label,
  value,
  options: {
    rows: 4,
    ...options
  }
});

/**
 * Creates an email input schema
 * @param {string} key - Input key
 * @param {string} label - Input label
 * @param {string} value - Default value
 * @param {object} options - Additional options
 * @returns {object} Email input schema
 */
export const createEmailInput = (key, label, value = '', options = {}) => ({
  type: 'email',
  key,
  label,
  value,
  rules: ['required', 'email'],
  ...options
});

/**
 * Creates a password input schema
 * @param {string} key - Input key
 * @param {string} label - Input label
 * @param {string} value - Default value
 * @param {object} options - Additional options
 * @returns {object} Password input schema
 */
export const createPasswordInput = (key, label, value = '', options = {}) => ({
  type: 'password',
  key,
  label,
  value,
  rules: ['required', 'min:6'],
  ...options
});

/**
 * Creates a date input schema
 * @param {string} key - Input key
 * @param {string} label - Input label
 * @param {string} value - Default value (ISO date string)
 * @param {object} options - Additional options
 * @returns {object} Date input schema
 */
export const createDateInput = (key, label, value = null, options = {}) => ({
  type: 'date',
  key,
  label,
  value: value || new Date().toISOString().split('T')[0],
  ...options
});

/**
 * Creates a datetime input schema
 * @param {string} key - Input key
 * @param {string} label - Input label
 * @param {string} value - Default value (ISO datetime string)
 * @param {object} options - Additional options
 * @returns {object} Datetime input schema
 */
export const createDateTimeInput = (key, label, value = null, options = {}) => ({
  type: 'datetime',
  key,
  label,
  value: value || new Date().toISOString().slice(0, 16),
  ...options
});

/**
 * Creates a time input schema
 * @param {string} key - Input key
 * @param {string} label - Input label
 * @param {string} value - Default value (HH:MM format)
 * @param {object} options - Additional options
 * @returns {object} Time input schema
 */
export const createTimeInput = (key, label, value = '12:00', options = {}) => ({
  type: 'time',
  key,
  label,
  value,
  ...options
});

/**
 * Creates a color input schema
 * @param {string} key - Input key
 * @param {string} label - Input label
 * @param {string} value - Default color value (hex)
 * @param {object} options - Additional options
 * @returns {object} Color input schema
 */
export const createColorInput = (key, label, value = '#3498db', options = {}) => ({
  type: 'color',
  key,
  label,
  value,
  ...options
});

/**
 * Creates a range input schema
 * @param {string} key - Input key
 * @param {string} label - Input label
 * @param {number} value - Default value
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @param {number} step - Step value
 * @param {object} options - Additional options
 * @returns {object} Range input schema
 */
export const createRangeInput = (key, label, value = 50, min = 0, max = 100, step = 1, options = {}) => ({
  type: 'range',
  key,
  label,
  value,
  options: {
    min,
    max,
    step,
    ...options
  }
});

// ==========================================
// COMPLEX INPUT BUILDERS
// ==========================================

/**
 * Creates a checkbox group input schema
 * @param {string} key - Input key
 * @param {string} label - Input label
 * @param {array} items - Checkbox options
 * @param {array} value - Default selected values
 * @param {object} options - Additional options
 * @returns {object} Checkbox group input schema
 */
export const createCheckboxGroupInput = (key, label, items, value = [], options = {}) => ({
  type: 'checkbox-group',
  key,
  label,
  value,
  options: {
    items,
    check_all: false,
    inline: false,
    ...options
  }
});

/**
 * Creates an editor input schema
 * @param {string} key - Input key
 * @param {string} label - Input label
 * @param {string} value - Default content
 * @param {object} options - Additional options
 * @returns {object} Editor input schema
 */
export const createEditorInput = (key, label, value = '', options = {}) => ({
  type: 'editor',
  key,
  label,
  value,
  options: {
    rows: 6,
    toolbar: true,
    charCount: true,
    ...options
  }
});

/**
 * Creates an image input schema
 * @param {string} key - Input key
 * @param {string} label - Input label
 * @param {string} value - Default image URL
 * @param {object} options - Additional options
 * @returns {object} Image input schema
 */
export const createImageInput = (key, label, value = null, options = {}) => ({
  type: 'image',
  key,
  label,
  value,
  options: {
    maxSize: 5 * 1024 * 1024, // 5MB
    accept: 'image/*',
    uploadText: 'Upload Image',
    uploadHint: 'PNG, JPG, GIF up to 5MB',
    ...options
  }
});

/**
 * Creates a map input schema
 * @param {string} key - Input key
 * @param {string} label - Input label
 * @param {object} value - Default location
 * @param {object} options - Additional options
 * @returns {object} Map input schema
 */
export const createMapInput = (key, label, value = null, options = {}) => ({
  type: 'map',
  key,
  label,
  value,
  options: {
    showSearch: true,
    showCoordinates: true,
    showCurrentLocation: true,
    defaultCenter: { lat: 50.4501, lng: 30.5234 },
    ...options
  }
});

// ==========================================
// COMMON OPTION SETS
// ==========================================

/**
 * Common select options for basic choices
 */
export const BASIC_SELECT_OPTIONS = [
  { value: 'option1', text: 'Option 1' },
  { value: 'option2', text: 'Option 2' },
  { value: 'option3', text: 'Option 3' }
];

/**
 * Common checkbox group options
 */
export const BASIC_CHECKBOX_OPTIONS = [
  { text: 'One', value: 'one' },
  { text: 'Two', value: 'two' },
  { text: 'Three', value: 'three' },
  { text: 'Four', value: 'four' },
  { text: 'Five', value: 'five' }
];

/**
 * Theme select options
 */
export const THEME_SELECT_OPTIONS = [
  { value: 'light', text: 'Light' },
  { value: 'dark', text: 'Dark' },
  { value: 'auto', text: 'Auto' }
];

// ==========================================
// VALIDATION RULE SETS
// ==========================================

/**
 * Common validation rules
 */
export const VALIDATION_RULES = {
  REQUIRED: ['required'],
  EMAIL: ['required', 'email'],
  PASSWORD: ['required', 'min:6'],
  NUMBER_POSITIVE: ['required', 'min:0'],
  TEXT_REQUIRED: ['required'],
  TEXT_MIN_3: ['required', 'min:3']
};

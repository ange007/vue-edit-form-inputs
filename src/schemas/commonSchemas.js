/**
 * Common Schema Collections
 *
 * This module provides pre-built schema collections for common use cases.
 * These schemas use the builder utilities to eliminate duplication across the project.
 */

import {
  createTextInput,
  createNumberInput,
  createCheckboxInput,
  createSelectInput,
  createTextareaInput,
  createEmailInput,
  createPasswordInput,
  createDateInput,
  createDateTimeInput,
  createTimeInput,
  createColorInput,
  createRangeInput,
  createCheckboxGroupInput,
  createEditorInput,
  createImageInput,
  createMapInput,
  BASIC_SELECT_OPTIONS,
  BASIC_CHECKBOX_OPTIONS,
  THEME_SELECT_OPTIONS,
  VALIDATION_RULES
} from '../utils/schemaBuilders.js';

import {
  createColumnStructure,
  createColumn,
  createTabStructure,
  createTab,
  createSectionStructure,
  createTwoColumnLayout,
  createFormWizard,
  STRUCTURE_PATTERNS
} from '../utils/structureBuilders.js';

// ==========================================
// BASIC SCHEMA COLLECTIONS
// ==========================================

/**
 * Basic test schema with common input types
 * Used across multiple test files
 */
export const BASIC_TEST_SCHEMA = [
  createTextInput('text', 'Text Input', 'Test Value'),
  createCheckboxInput('checkbox', 'Checkbox Input', true),
  createSelectInput('select', 'Select Input', BASIC_SELECT_OPTIONS, 'option2')
];

/**
 * Extended test schema with validation
 * Used for testing form validation functionality
 */
export const VALIDATION_TEST_SCHEMA = [
  createTextInput('text', 'Text Input', '', { rules: VALIDATION_RULES.REQUIRED }),
  createNumberInput('number', 'Number Input', 0, { rules: VALIDATION_RULES.NUMBER_POSITIVE }),
  createEmailInput('email', 'Email Input'),
  createPasswordInput('password', 'Password Input'),
  createCheckboxInput('checkbox', 'Checkbox Input', false)
];

/**
 * Complete input showcase schema
 * Demonstrates all available input types
 */
export const COMPLETE_INPUT_SHOWCASE = [
  createTextInput('text', 'Text Input', 'Sample text'),
  createNumberInput('number', 'Number Input', 42),
  createEmailInput('email', 'Email Input', 'user@example.com'),
  createPasswordInput('password', 'Password Input'),
  createTextareaInput('textarea', 'Textarea Input', 'Default textarea content'),
  createDateInput('date', 'Date Input'),
  createDateTimeInput('datetime', 'DateTime Input'),
  createTimeInput('time', 'Time Input'),
  createColorInput('color', 'Color Input'),
  createRangeInput('range', 'Range Input'),
  createCheckboxInput('checkbox', 'Checkbox Input', true),
  createSelectInput('select', 'Select Input', BASIC_SELECT_OPTIONS, 'option2'),
  createCheckboxGroupInput('checkbox-group', 'Checkbox Group', BASIC_CHECKBOX_OPTIONS, ['one', 'three']),
  createEditorInput('editor', 'Rich Text Editor', 'This is **bold** text and *italic* text.'),
  createImageInput('image', 'Image Upload'),
  createMapInput('map', 'Location Picker')
];

// ==========================================
// STRUCTURED SCHEMA COLLECTIONS
// ==========================================

/**
 * User information schema with sections
 */
export const USER_INFO_SCHEMA = [
  createSectionStructure('Personal Information', [
    createTextInput('firstName', 'First Name', '', { rules: VALIDATION_RULES.REQUIRED }),
    createTextInput('lastName', 'Last Name', '', { rules: VALIDATION_RULES.REQUIRED }),
    createDateInput('birthDate', 'Birth Date'),
    createSelectInput('gender', 'Gender', [
      { value: 'male', text: 'Male' },
      { value: 'female', text: 'Female' },
      { value: 'other', text: 'Other' }
    ])
  ]),
  createSectionStructure('Contact Information', [
    createEmailInput('email', 'Email Address'),
    createTextInput('phone', 'Phone Number', '', { rules: VALIDATION_RULES.REQUIRED }),
    createTextareaInput('address', 'Address', '', { rows: 3 })
  ])
];

/**
 * Settings form schema with tabs
 */
export const SETTINGS_FORM_SCHEMA = [
  createTabStructure([
    createTab('General', [
      createTextInput('siteName', 'Site Name', '', { rules: VALIDATION_RULES.REQUIRED }),
      createTextareaInput('description', 'Description', '', { rows: 3 }),
      createSelectInput('language', 'Language', [
        { value: 'en', text: 'English' },
        { value: 'uk', text: 'Українська' },
        { value: 'es', text: 'Español' }
      ], 'en'),
      createSelectInput('theme', 'Theme', THEME_SELECT_OPTIONS, 'light')
    ]),
    createTab('Security', [
      createCheckboxInput('twoFactorAuth', 'Enable Two-Factor Authentication', false),
      createCheckboxInput('loginNotifications', 'Login Notifications', true),
      createNumberInput('sessionTimeout', 'Session Timeout (minutes)', 30, {
        rules: VALIDATION_RULES.NUMBER_POSITIVE
      })
    ]),
    createTab('Notifications', [
      createCheckboxInput('emailNotifications', 'Email Notifications', true),
      createCheckboxInput('pushNotifications', 'Push Notifications', false),
      createCheckboxGroupInput('notificationTypes', 'Notification Types', [
        { text: 'System Updates', value: 'system' },
        { text: 'Security Alerts', value: 'security' },
        { text: 'Marketing', value: 'marketing' }
      ], ['system', 'security'])
    ])
  ])
];

/**
 * Complex structure test schema (replaces TestForm.vue complex schema)
 */
export const COMPLEX_STRUCTURE_SCHEMA = [
  createTabStructure([
    createTab('Main', [
      createTextInput('text', 'Text Input', 'Sample text value'),
      createColumnStructure([
        createColumn([
          createNumberInput('number', 'Number Input', 42)
        ], 6),
        createColumn([
          createColorInput('color', 'Color Input', '#3498db')
        ], 2),
        createColumn([
          createCheckboxInput('checkbox', 'Checkbox Input', true)
        ], 2),
        createColumn([
          createCheckboxInput('switch', 'Switch Input', false, {
            isSwitch: true
          })
        ], 2)
      ]),
      createCheckboxGroupInput('checkbox-group', 'Checkbox Group', BASIC_CHECKBOX_OPTIONS, ['one', 'three'], {
        check_all: true
      }),
      createCheckboxGroupInput('checkbox-group-inline', 'Checkbox Group Inline', BASIC_CHECKBOX_OPTIONS, ['two', 'four'], {
        inline: true
      }),
      createColumnStructure([
        createColumn([
          createDateTimeInput('date-time', 'DateTime Input', '2024-01-15T14:30:00')
        ], 4),
        createColumn([
          createDateInput('date', 'Date Input', '2024-01-15')
        ], 4),
        createColumn([
          createTimeInput('time', 'Time Input', '14:30')
        ], 4)
      ]),
      createColumnStructure([
        createColumn([
          createSelectInput('select', 'Select Input', [
            { label: 'One', value: 'one' },
            { label: 'Two', value: 'two' },
            { label: 'Three', value: 'three' }
          ], 'two')
        ], 6),
        createColumn([
          createSelectInput('multi-select', 'Multi Select', [
            { label: 'One', value: 'one' },
            { label: 'Two', value: 'two' },
            { label: 'Three', value: 'three' }
          ], ['one', 'three'], {
            clearable: true,
            multiple: true
          })
        ], 6)
      ])
    ]),
    createTab('Additional', [
      createImageInput('image', 'Image Upload', 'https://via.placeholder.com/150'),
      createMapInput('map', 'Location Picker', {
        lat: 50.4501,
        lng: 30.5234,
        address: 'Kyiv, Ukraine'
      }),
      createEditorInput('editor', 'Rich Text Editor', '<p>This is <strong>rich text</strong> content with <em>formatting</em>.</p>')
    ]),
    createTab('Structure', [
      // List structure will be added here
    ])
  ])
];

// ==========================================
// FORM PATTERN COLLECTIONS
// ==========================================

/**
 * Contact form schema
 */
export const CONTACT_FORM_SCHEMA = [
  createTwoColumnLayout(
    [
      createTextInput('firstName', 'First Name', '', { rules: VALIDATION_RULES.REQUIRED }),
      createEmailInput('email', 'Email Address'),
      createTextInput('phone', 'Phone Number')
    ],
    [
      createTextInput('lastName', 'Last Name', '', { rules: VALIDATION_RULES.REQUIRED }),
      createTextInput('company', 'Company'),
      createSelectInput('subject', 'Subject', [
        { value: 'general', text: 'General Inquiry' },
        { value: 'support', text: 'Technical Support' },
        { value: 'sales', text: 'Sales Question' }
      ])
    ]
  ),
  createTextareaInput('message', 'Message', '', {
    rows: 6,
    rules: VALIDATION_RULES.REQUIRED
  })
];

/**
 * Registration form wizard schema
 */
export const REGISTRATION_WIZARD_SCHEMA = [
  createFormWizard([
    {
      label: 'Account',
      inputs: [
        createTextInput('username', 'Username', '', { rules: VALIDATION_RULES.TEXT_MIN_3 }),
        createEmailInput('email', 'Email Address'),
        createPasswordInput('password', 'Password'),
        createPasswordInput('confirmPassword', 'Confirm Password')
      ]
    },
    {
      label: 'Profile',
      inputs: [
        createTextInput('firstName', 'First Name', '', { rules: VALIDATION_RULES.REQUIRED }),
        createTextInput('lastName', 'Last Name', '', { rules: VALIDATION_RULES.REQUIRED }),
        createDateInput('birthDate', 'Birth Date'),
        createImageInput('avatar', 'Profile Picture')
      ]
    },
    {
      label: 'Preferences',
      inputs: [
        createSelectInput('language', 'Preferred Language', [
          { value: 'en', text: 'English' },
          { value: 'uk', text: 'Українська' }
        ], 'en'),
        createSelectInput('theme', 'Theme', THEME_SELECT_OPTIONS, 'light'),
        createCheckboxGroupInput('interests', 'Interests', [
          { text: 'Technology', value: 'tech' },
          { text: 'Sports', value: 'sports' },
          { text: 'Music', value: 'music' },
          { text: 'Travel', value: 'travel' }
        ])
      ]
    }
  ])
];

/**
 * Product form schema
 */
export const PRODUCT_FORM_SCHEMA = [
  createSectionStructure('Basic Information', [
    createTextInput('name', 'Product Name', '', { rules: VALIDATION_RULES.REQUIRED }),
    createTextInput('sku', 'SKU', '', { rules: VALIDATION_RULES.REQUIRED }),
    createTextareaInput('description', 'Description', '', { rows: 4 }),
    createNumberInput('price', 'Price', 0, { rules: VALIDATION_RULES.NUMBER_POSITIVE })
  ]),
  createSectionStructure('Media', [
    createImageInput('mainImage', 'Main Product Image'),
    createImageInput('gallery', 'Gallery Images', null, { multiple: true })
  ]),
  createSectionStructure('Inventory', [
    createNumberInput('stock', 'Stock Quantity', 0, { rules: VALIDATION_RULES.NUMBER_POSITIVE }),
    createCheckboxInput('trackInventory', 'Track Inventory', true),
    createCheckboxInput('allowBackorders', 'Allow Backorders', false)
  ])
];

// ==========================================
// EXPORT COLLECTIONS BY CATEGORY
// ==========================================

/**
 * Test schemas for automated testing
 */
export const TEST_SCHEMAS = {
  BASIC: BASIC_TEST_SCHEMA,
  VALIDATION: VALIDATION_TEST_SCHEMA,
  COMPLETE: COMPLETE_INPUT_SHOWCASE,
  COMPLEX: COMPLEX_STRUCTURE_SCHEMA
};

/**
 * Form pattern schemas for common use cases
 */
export const FORM_PATTERNS = {
  USER_INFO: USER_INFO_SCHEMA,
  SETTINGS: SETTINGS_FORM_SCHEMA,
  CONTACT: CONTACT_FORM_SCHEMA,
  REGISTRATION: REGISTRATION_WIZARD_SCHEMA,
  PRODUCT: PRODUCT_FORM_SCHEMA
};

/**
 * All available schemas
 */
export const ALL_SCHEMAS = {
  ...TEST_SCHEMAS,
  ...FORM_PATTERNS
};

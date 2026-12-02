// Static demo schemas for TestForm.vue. Broken into one section per const so
// each stays well under the code-health function-length limit.

export const basicSchema = [
  {
    type: 'columns',
    items: [
      {
        size: 6,
        inputs: [{ key: 'text', type: 'text', label: 'Text Input', placeholder: 'Enter text...' }]
      },
      {
        size: 6,
        inputs: [{ key: 'email', type: 'email', label: 'Email', placeholder: 'email@example.com' }]
      }
    ]
  },
  { key: 'password', type: 'password', label: 'Password', placeholder: 'Enter password...' },
  {
    type: 'columns',
    items: [
      { size: 4, inputs: [{ key: 'number', type: 'number', label: 'Number', options: { min: 0, max: 100 } }] },
      { size: 4, inputs: [{ key: 'date', type: 'date', label: 'Date' }] },
      { size: 4, inputs: [{ key: 'time', type: 'time', label: 'Time' }] }
    ]
  },
  { key: 'textarea', type: 'textarea', label: 'Textarea', placeholder: 'Enter description...', options: { rows: 4 } },
  {
    type: 'columns',
    items: [
      { size: 6, inputs: [{ key: 'color', type: 'color', label: 'Color Picker' }] },
      {
        size: 6,
        inputs: [{ key: 'range', type: 'range', label: 'Range Slider', options: { min: 0, max: 100, step: 5 } }]
      }
    ]
  },
  { key: 'file', type: 'file', label: 'File Upload', options: { accept: 'image/*' } },
  {
    type: 'columns',
    items: [
      { size: 4, inputs: [{ key: 'checkbox', type: 'checkbox', label: 'CheckBox' }] },
      { size: 4, inputs: [{ key: 'switch', type: 'switch', label: 'Switch' }] },
      {
        size: 4,
        inputs: [
          {
            key: 'radio',
            type: 'radio',
            label: 'Radio',
            items: [
              { value: 'male', text: 'Male' },
              { value: 'female', text: 'Female' },
              { value: 'other', text: 'Other' }
            ]
          }
        ]
      }
    ]
  },
  {
    key: 'select',
    type: 'select',
    label: 'Select',
    items: [
      { value: '', text: 'Select country...' },
      { value: 'ua', text: 'Ukraine' },
      { value: 'us', text: 'United States' },
      { value: 'gb', text: 'United Kingdom' },
      { value: 'de', text: 'Germany' }
    ]
  }
];

export const advancedSchema = [
  { key: 'tags', type: 'tags', label: 'Tags (comma separated)', placeholder: 'vue, react, angular' },
  {
    key: 'richtext',
    type: 'rich-text',
    label: 'Rich Text (fallback textarea)',
    placeholder: 'Enter formatted text...'
  },
  {
    key: 'checkboxgroup',
    type: 'checkbox-group',
    label: 'Select Features',
    options: { checkAll: true },
    items: [
      { value: 'feature1', text: 'Feature 1' },
      { value: 'feature2', text: 'Feature 2' },
      { value: 'feature3', text: 'Feature 3' },
      { value: 'feature4', text: 'Feature 4' }
    ]
  },
  { key: 'spinumber', type: 'spin-number', label: 'Quantity', options: { min: 0, max: 100, step: 1 } },
  {
    key: 'alignment',
    type: 'button-toggle-group',
    label: 'Alignment (single-select)',
    items: [
      { value: 'left', label: 'Left' },
      { value: 'center', label: 'Center' },
      { value: 'right', label: 'Right' },
      { value: 'justify', label: 'Justify' }
    ]
  },
  {
    key: 'features',
    type: 'button-toggle-group',
    label: 'Features (multi-select)',
    options: { multiple: true },
    items: [
      { value: 'feature1', label: 'Feature 1' },
      { value: 'feature2', label: 'Feature 2' },
      { value: 'feature3', label: 'Feature 3' }
    ]
  },
  { key: 'eventStart', type: 'date-time', label: 'Event Start (datetime-local)' },
  { key: 'vacationPeriod', type: 'date-range', label: 'Vacation Period (start/end)' },
  {
    key: 'countrySearch',
    type: 'combobox',
    label: 'Country — searchable (default)',
    placeholder: 'Type to search...',
    options: { clearable: true },
    items: [
      { value: 'ua', text: 'Ukraine' },
      { value: 'us', text: 'United States' },
      { value: 'gb', text: 'United Kingdom' },
      { value: 'de', text: 'Germany' },
      { value: 'fr', text: 'France' },
      { value: 'pl', text: 'Poland' },
      { value: 'jp', text: 'Japan' }
    ]
  },
  {
    key: 'countryNoSearch',
    type: 'combobox',
    label: 'Country — searchable=false, clearable',
    options: { searchable: false, clearable: true, noOptionsText: 'Немає варіантів' },
    items: [
      { value: 'ua', text: 'Ukraine' },
      { value: 'us', text: 'United States' },
      { value: 'gb', text: 'United Kingdom' },
      { value: 'de', text: 'Germany' }
    ]
  },
  {
    key: 'countryMulti',
    type: 'combobox',
    label: 'Countries — multi-select (multiple)',
    placeholder: 'Pick countries...',
    options: { multiple: true },
    items: [
      { value: 'ua', text: 'Ukraine' },
      { value: 'us', text: 'United States' },
      { value: 'gb', text: 'United Kingdom' },
      { value: 'de', text: 'Germany' },
      { value: 'fr', text: 'France' },
      { value: 'pl', text: 'Poland' }
    ]
  },
  {
    key: 'countryMlSearch',
    type: 'combobox',
    label: 'Country — multilang labels (currentLanguage=uk)',
    currentLanguage: 'uk',
    options: { clearable: true },
    items: [
      { value: 'ua', text: { en: 'Ukraine', uk: 'Україна' } },
      { value: 'us', text: { en: 'United States', uk: 'США' } },
      { value: 'de', text: { en: 'Germany', uk: 'Німеччина' } },
      { value: 'fr', text: { en: 'France', uk: 'Франція' } }
    ]
  },
  {
    key: 'selectNativeSearch',
    type: 'select',
    label: 'select (native) — searchable + clearable',
    placeholder: 'Пошук...',
    options: { searchable: true, clearable: true },
    items: [
      { value: 'ua', text: 'Ukraine' },
      { value: 'us', text: 'United States' },
      { value: 'gb', text: 'United Kingdom' },
      { value: 'de', text: 'Germany' },
      { value: 'fr', text: 'France' },
      { value: 'pl', text: 'Poland' }
    ]
  },
  {
    key: 'selectNativeMulti',
    type: 'select',
    label: 'select (native) — multiple (чіпи)',
    placeholder: 'Оберіть країни...',
    options: { multiple: true },
    items: [
      { value: 'ua', text: 'Ukraine' },
      { value: 'us', text: 'United States' },
      { value: 'gb', text: 'United Kingdom' },
      { value: 'de', text: 'Germany' },
      { value: 'fr', text: 'France' },
      { value: 'pl', text: 'Poland' }
    ]
  },
  {
    key: 'selectNativePlain',
    type: 'select',
    label: 'select (native) — searchable=false (plain список)',
    options: { searchable: false, clearable: true },
    items: [
      { value: 'ua', text: 'Ukraine' },
      { value: 'us', text: 'United States' },
      { value: 'gb', text: 'United Kingdom' },
      { value: 'de', text: 'Germany' }
    ]
  },
  {
    key: 'brandColor',
    type: 'color-palette',
    label: 'Brand color (palette + custom)',
    placeholder: '#000000',
    options: {
      palette: [
        '#0d6efd',
        '#6610f2',
        '#6f42c1',
        '#d63384',
        '#dc3545',
        '#fd7e14',
        '#ffc107',
        '#198754',
        '#20c997',
        '#0dcaf0',
        '#212529',
        '#ffffff'
      ]
    }
  },
  {
    key: 'brandColorThemed',
    type: 'color-palette',
    label: 'Brand color — themed swatches',
    options: {
      useThemeColors: true,
      themeLabel: 'Theme',
      customLabel: 'Custom',
      palette: ['#0d6efd', '#dc3545', '#198754', '#ffc107']
    }
  },
  {
    key: 'brandColorPaletteOnly',
    type: 'color-palette',
    label: 'Palette only (no custom input)',
    options: {
      showCustom: false,
      palette: ['#000000', '#ffffff', '#f8f9fa', '#212529', '#0d6efd', '#dc3545']
    }
  },
  {
    key: 'heroGradient',
    type: 'gradient',
    label: 'Hero gradient'
  }
];

export const validationSchema = [
  {
    key: 'username',
    type: 'text',
    label: 'Username',
    required: true,
    validation: {
      required: 'Username is required',
      minLength: { value: 3, message: 'Username must be at least 3 characters' }
    }
  },
  {
    key: 'email',
    type: 'email',
    label: 'Email',
    required: true,
    validation: {
      required: 'Email is required',
      pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Invalid email address' }
    }
  },
  {
    key: 'age',
    type: 'number',
    label: 'Age',
    required: true,
    validation: {
      required: 'Age is required',
      min: { value: 18, message: 'Must be at least 18 years old' },
      max: { value: 100, message: 'Must be less than 100 years old' }
    }
  },
  {
    key: 'password',
    type: 'password',
    label: 'Password',
    required: true,
    validation: {
      required: 'Password is required',
      minLength: { value: 8, message: 'Password must be at least 8 characters' },
      pattern: {
        value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/,
        message: 'Password must contain at least one uppercase letter, one lowercase letter and one number'
      }
    }
  },
  {
    key: 'confirmPassword',
    type: 'password',
    label: 'Confirm Password',
    required: true,
    validation: {
      required: 'Please confirm your password',
      match: { field: 'password', message: 'Passwords do not match' }
    }
  },
  {
    key: 'companyName',
    type: 'select',
    label: 'Account type',
    items: [
      { value: 'personal', text: 'Personal' },
      { value: 'business', text: 'Business' }
    ]
  },
  {
    key: 'taxId',
    type: 'text',
    label: 'Tax ID — required when companyName=business (Phase 10B)',
    validation: [
      { name: 'required_if', params: ['companyName', 'business'], message: 'Tax ID required for business accounts' }
    ]
  },
  { key: 'startDate', type: 'date', label: 'Start date' },
  {
    key: 'endDate',
    type: 'date',
    label: 'End date — must be after startDate (Phase 10B)',
    validation: [{ name: 'after', params: ['startDate'], message: 'End must be after start' }]
  }
];

export const conditionalSchema = [
  {
    key: 'role',
    type: 'select',
    label: 'Role',
    items: [
      { value: 'admin', text: 'Admin' },
      { value: 'editor', text: 'Editor' },
      { value: 'user', text: 'User' }
    ]
  },
  {
    key: 'adminNotes',
    type: 'textarea',
    label: 'Admin Notes — visible when role === "admin" (legacy primitive)',
    visible: { role: 'admin' }
  },
  { key: 'age', type: 'number', label: 'Age' },
  {
    key: 'adultConfirm',
    type: 'checkbox',
    label: 'I confirm I am over 18 — visible when age > 18 (operator: greater_than)',
    visible: { age: { value: 18, operator: 'greater_than' } }
  },
  {
    key: 'status',
    type: 'select',
    label: 'Status',
    items: [
      { value: 'active', text: 'Active' },
      { value: 'banned', text: 'Banned' },
      { value: 'pending', text: 'Pending' }
    ]
  },
  {
    key: 'banReason',
    type: 'text',
    label: 'Ban reason — visible when status !== "active" (operator: not_equals)',
    visible: { status: { value: 'active', operator: 'not_equals' } }
  },
  { key: 'tags', type: 'tags', label: 'Tags' },
  {
    key: 'tagsDescription',
    type: 'textarea',
    label: 'Tags description — visible when tags is not_empty',
    visible: { tags: { operator: 'not_empty' } }
  },
  { key: 'isAdmin', type: 'switch', label: 'Is Admin' },
  { key: 'active', type: 'switch', label: 'Active' },
  {
    key: 'adminPanel',
    type: 'text',
    label: 'Admin panel URL — visible when isAdmin AND active (AND across fields)',
    visible: { isAdmin: true, active: true }
  },
  {
    key: 'exprDemo',
    type: 'text',
    label: 'Expression demo — visible when role==="admin" && age > 18 (Phase 10A)',
    visible: 'role === "admin" && age > 18'
  },
  {
    key: 'exprDemo2',
    type: 'text',
    label: 'Expression — visible when contains(tags, "vue") || isAdmin',
    visible: 'contains(tags, "vue") || isAdmin'
  }
];

export const structureSchema = [
  {
    type: 'columns',
    items: [
      { size: 6, inputs: [{ key: 'firstName', type: 'text', label: 'First Name', placeholder: 'John' }] },
      { size: 6, inputs: [{ key: 'lastName', type: 'text', label: 'Last Name', placeholder: 'Doe' }] }
    ]
  },
  {
    type: 'section',
    key: 'address',
    label: 'Address (keyed Section — see toggle effect)',
    inputs: [
      {
        type: 'columns',
        items: [
          { size: 4, inputs: [{ key: 'city', type: 'text', label: 'City', placeholder: 'Kyiv' }] },
          { size: 4, inputs: [{ key: 'zip', type: 'text', label: 'ZIP Code', placeholder: '01001' }] },
          {
            size: 4,
            inputs: [
              {
                key: 'country',
                type: 'select',
                label: 'Country',
                items: [
                  { value: '', text: 'Select...' },
                  { value: 'ua', text: 'Ukraine' },
                  { value: 'us', text: 'USA' },
                  { value: 'gb', text: 'UK' }
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    type: 'tabs',
    variant: 'tabs',
    justify: false,
    fill: false,
    lazyLoad: true,
    fade: true,
    allowAddTab: false,
    maxTabs: 10,
    inputs: [
      {
        key: 'main',
        label: 'Main Tab',
        icon: 'house-fill',
        iconType: 'class',
        badge: 'New',
        inputs: [
          { key: 'text', type: 'text', label: 'Text Input', placeholder: 'Enter text...' },
          { key: 'description', type: 'textarea', label: 'Description', options: { rows: 3 } },
          {
            type: 'columns',
            items: [
              { size: 6, inputs: [{ key: 'number', type: 'number', label: 'Number', options: { min: 0, max: 100 } }] },
              { size: 2, inputs: [{ key: 'color', type: 'color', label: 'Color' }] },
              { size: 2, inputs: [{ key: 'checkbox', type: 'checkbox', label: 'Checkbox' }] },
              { size: 2, inputs: [{ key: 'switch', type: 'switch', label: 'Switch' }] }
            ]
          }
        ]
      },
      {
        key: 'list',
        label: 'List Tab',
        icon: 'list-ul',
        iconType: 'class',
        inputs: [
          {
            type: 'list',
            key: 'items',
            label: 'Dynamic List (full)',
            showItemCount: true,
            allowAdd: true,
            allowDelete: true,
            allowSort: true,
            allowClearAll: true,
            addButtonText: 'Add Item',
            emptyText: 'No items yet. Add one!',
            minItems: 0,
            maxItems: 10,
            template: {
              type: 'columns',
              items: [
                { size: 8, inputs: [{ key: 'text', type: 'text', label: 'Item Text', value: 'Default text' }] },
                { size: 4, inputs: [{ key: 'active', type: 'checkbox', label: 'Active', value: true }] }
              ]
            }
          },
          {
            type: 'list',
            key: 'compactItems',
            label: 'Compact List (compact: true)',
            compact: true,
            allowAdd: true,
            allowRemove: true,
            allowReorder: true,
            addButtonText: 'Add row',
            emptyText: 'No rows.',
            template: {
              type: 'columns',
              items: [
                { size: 9, inputs: [{ key: 'text', type: 'text', label: 'Row text' }] },
                { size: 3, inputs: [{ key: 'active', type: 'checkbox', label: 'Active' }] }
              ]
            }
          },
          {
            type: 'compact-list',
            key: 'compactNative',
            label: 'Native Compact List (HTML5 drag)',
            canSort: true,
            allowAdd: true,
            allowRemove: true,
            minItems: 1,
            itemSchema: [
              {
                type: 'columns',
                items: [
                  { size: 9, inputs: [{ key: 'text', type: 'text', label: 'Text' }] },
                  { size: 3, inputs: [{ key: 'active', type: 'checkbox', label: 'Active' }] }
                ]
              }
            ]
          }
        ]
      },
      {
        key: 'section',
        label: 'Section Tab',
        icon: 'layers',
        iconType: 'class',
        inputs: [
          {
            type: 'section',
            label: 'Collapsible Section (no key — children at root)',
            collapsible: true,
            collapsed: false,
            inputs: [
              { key: 'sectionText', type: 'text', label: 'Section Input' },
              { key: 'sectionEmail', type: 'email', label: 'Email' }
            ]
          },
          {
            type: 'section',
            key: 'profile',
            label: 'Profile Section (keyed — toggle Structured/Flatten to see nesting)',
            collapsible: true,
            collapsed: false,
            inputs: [
              { key: 'bio', type: 'textarea', label: 'Bio', options: { rows: 2 } },
              { key: 'website', type: 'text', label: 'Website' }
            ]
          },
          {
            type: 'switch-section',
            key: 'enableFeature',
            label: 'Enable Advanced Features',
            description: 'Toggle to show/hide advanced options',
            useCardStyling: true,
            showDescription: true,
            inputs: [
              { key: 'advancedOption1', type: 'text', label: 'Advanced Option 1' },
              {
                key: 'advancedOption2',
                type: 'select',
                label: 'Advanced Option 2',
                items: [
                  { value: 'opt1', text: 'Option 1' },
                  { value: 'opt2', text: 'Option 2' }
                ]
              }
            ]
          },
          {
            type: 'accordion',
            label: 'FAQ Accordion (single-open)',
            openFirst: true,
            inputs: [
              {
                key: 'faq1',
                label: 'Question 1 — How to install?',
                inputs: [{ key: 'answer1', type: 'textarea', label: 'Answer', options: { rows: 2 } }]
              },
              {
                key: 'faq2',
                label: 'Question 2 — How to configure?',
                inputs: [{ key: 'answer2', type: 'textarea', label: 'Answer', options: { rows: 2 } }]
              },
              {
                key: 'faq3',
                label: 'Question 3 — Troubleshooting',
                inputs: [{ key: 'answer3', type: 'textarea', label: 'Answer', options: { rows: 2 } }]
              }
            ]
          },
          {
            type: 'accordion-section',
            label: 'Settings Accordion (multi-open)',
            multiple: true,
            inputs: [
              {
                key: 'general',
                label: 'General Settings',
                defaultOpen: true,
                inputs: [
                  { key: 'siteName', type: 'text', label: 'Site Name' },
                  { key: 'siteEmail', type: 'email', label: 'Email' }
                ]
              },
              {
                key: 'appearance',
                label: 'Appearance',
                inputs: [
                  {
                    key: 'theme',
                    type: 'select',
                    label: 'Theme',
                    items: [
                      { value: 'light', text: 'Light' },
                      { value: 'dark', text: 'Dark' }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    type: 'tabs',
    key: 'userPrefs',
    flatten: false,
    inputs: [
      {
        key: 'general',
        label: 'General',
        inputs: [
          { key: 'displayName', type: 'text', label: 'Display Name' },
          {
            key: 'language',
            type: 'select',
            label: 'Language',
            items: [
              { value: 'en', text: 'English' },
              { value: 'uk', text: 'Українська' }
            ]
          }
        ]
      },
      {
        key: 'notifications',
        label: 'Notifications',
        inputs: [
          { key: 'emailOptIn', type: 'switch', label: 'Email notifications' },
          { key: 'pushOptIn', type: 'switch', label: 'Push notifications' }
        ]
      }
    ]
  }
];

export const variantsSchema = [
  {
    key: 'selectSingle',
    type: 'select',
    label: 'Select (Single)',
    items: [
      { value: 'opt1', text: 'Option 1' },
      { value: 'opt2', text: 'Option 2' },
      { value: 'opt3', text: 'Option 3' }
    ]
  },
  {
    key: 'selectMultiple',
    type: 'select',
    label: 'Select (Multiple)',
    options: { multiple: true },
    items: [
      { value: 'opt1', text: 'Option 1' },
      { value: 'opt2', text: 'Option 2' },
      { value: 'opt3', text: 'Option 3' },
      { value: 'opt4', text: 'Option 4' }
    ]
  },
  {
    key: 'selectSearchable',
    type: 'select',
    label: 'Select (Searchable)',
    options: { searchable: true },
    items: [
      { value: 'ua', text: 'Ukraine' },
      { value: 'us', text: 'United States' },
      { value: 'gb', text: 'United Kingdom' },
      { value: 'de', text: 'Germany' },
      { value: 'fr', text: 'France' },
      { value: 'pl', text: 'Poland' }
    ]
  },
  { key: 'fileSingle', type: 'file', label: 'File Upload (Single)' },
  { key: 'fileMultiple', type: 'file', label: 'File Upload (Multiple)', options: { multiple: true } },
  { key: 'dateSingle', type: 'date', label: 'Date (Single)' },
  { key: 'dateRange', type: 'date', label: 'Date (Range)', options: { range: true } },
  { key: 'timeSingle', type: 'time', label: 'Time (Single)' },
  { key: 'timeRange', type: 'time', label: 'Time (Range)', options: { range: true } },
  { key: 'tagsNoOptions', type: 'tags', label: 'Tags (Free Input)' },
  {
    key: 'tagsWithOptions',
    type: 'tags',
    label: 'Tags (With Options)',
    items: [
      { value: 'vue', text: 'Vue.js' },
      { value: 'react', text: 'React' },
      { value: 'angular', text: 'Angular' }
    ]
  }
];

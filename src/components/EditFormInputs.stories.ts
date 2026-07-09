import type { Meta, StoryObj } from '@storybook/vue3';
import EditFormInputs from './EditFormInputs.vue';
import type { TBaseFormInputSchema } from '../types/interfaces';

const meta: Meta<typeof EditFormInputs> = {
  title: 'Form/EditFormInputs',
  component: EditFormInputs,
  args: {
    modelValue: {},
    schema: []
  },
  parameters: {
    layout: 'padded'
  }
};

export default meta;

type Story = StoryObj<typeof EditFormInputs>

const basicSchema: TBaseFormInputSchema[] = [
  { type: 'text', key: 'name', label: 'Name', placeholder: 'Your name' },
  { type: 'email', key: 'email', label: 'Email' },
  { type: 'select', key: 'role', label: 'Role', options: { items: [
    { value: 'user', label: 'User' },
    { value: 'admin', label: 'Admin' }
  ] } },
  { type: 'checkbox', key: 'terms', label: 'Accept terms', value: false }
];

export const Basic: Story = {
  args: {
    modelValue: {
      name: 'John Doe',
      email: 'john@example.com',
      role: 'admin',
      terms: true
    },
    schema: basicSchema,
    isMultiLang: false
  }
};

export const MultiLang: Story = {
  args: {
    modelValue: {},
    schema: [
      {
        type: 'multilang-section',
        key: 'translations',
        label: 'Translations',
        inputs: [
          { type: 'text', key: 'title', label: { en: 'Title', uk: 'Заголовок' } },
          { type: 'textarea', key: 'body', label: { en: 'Body', uk: 'Текст' } }
        ]
      }
    ],
    isMultiLang: true,
    langList: [
      { value: 'en', text: 'English' },
      { value: 'uk', text: 'Українська' }
    ]
  }
};

// ─── Structure stories ─────────────────────────────────────────────────────

export const ColumnsAndTabs: Story = {
  args: {
    modelValue: {
      firstName: 'Jane',
      lastName: 'Doe',
      city: 'Kyiv',
      country: 'ua',
      text: 'Hello World',
      number: 42,
      color: '#007bff',
      checkbox: true
    },
    isFlatten: true,
    schema: [
      {
        type: 'columns',
        items: [
          { size: 6, inputs: [{ key: 'firstName', type: 'text', label: 'First Name', placeholder: 'John' }] },
          { size: 6, inputs: [{ key: 'lastName', type: 'text', label: 'Last Name', placeholder: 'Doe' }] }
        ]
      },
      {
        type: 'columns',
        items: [
          { size: 6, inputs: [{ key: 'city', type: 'text', label: 'City' }] },
          {
            size: 6,
            inputs: [
              {
                key: 'country',
                type: 'select',
                label: 'Country',
                options: [
                  { value: '', text: 'Select country...' },
                  { value: 'ua', text: 'Ukraine' },
                  { value: 'us', text: 'United States' }
                ]
              }
            ]
          }
        ]
      },
      {
        type: 'tabs',
        inputs: [
          {
            key: 'main',
            label: 'Main',
            inputs: [
              { key: 'text', type: 'text', label: 'Text Input' },
              {
                type: 'columns',
                items: [
                  { size: 4, inputs: [{ key: 'number', type: 'number', label: 'Number', min: 0, max: 100 }] },
                  { size: 4, inputs: [{ key: 'color', type: 'color', label: 'Color' }] },
                  { size: 4, inputs: [{ key: 'checkbox', type: 'checkbox', label: 'Checkbox' }] }
                ]
              }
            ]
          },
          {
            key: 'settings',
            label: 'Settings',
            inputs: [
              { key: 'slug', type: 'text', label: 'Slug', placeholder: 'my-page' },
              { key: 'active', type: 'switch', label: 'Active' }
            ]
          }
        ]
      }
    ]
  }
};

export const WithList: Story = {
  args: {
    modelValue: {
      pageTitle: 'My Page',
      items: [
        { text: 'First item', active: true, _key: 'k1' },
        { text: 'Second item', active: false, _key: 'k2' }
      ]
    },
    isFlatten: true,
    schema: [
      { key: 'pageTitle', type: 'text', label: 'Page Title' },
      {
        type: 'list',
        key: 'items',
        label: 'Items',
        showItemCount: true,
        allowAdd: true,
        allowDelete: true,
        allowSort: true,
        allowClearAll: true,
        addButtonText: 'Add Item',
        emptyText: 'No items yet. Click "Add Item" to create one.',
        minItems: 0,
        maxItems: 10,
        template: {
          type: 'columns',
          items: [
            { size: 8, inputs: [{ key: 'text', type: 'text', label: 'Item Text', placeholder: 'Enter text...' }] },
            { size: 4, inputs: [{ key: 'active', type: 'checkbox', label: 'Active', value: true }] }
          ]
        }
      }
    ]
  }
};

export const WithSwitchSection: Story = {
  args: {
    modelValue: {
      name: 'My Product',
      feature: {
        enabled: true,
        data: {
          advancedOption: 'some value',
          priority: 'high'
        }
      }
    },
    isFlatten: true,
    schema: [
      { key: 'name', type: 'text', label: 'Product Name' },
      {
        type: 'switch-section',
        key: 'feature',
        label: 'Enable Advanced Features',
        description: 'Toggle to configure advanced settings',
        showDescription: true,
        useCardStyling: true,
        defaultEnabled: false,
        inputs: [
          { key: 'advancedOption', type: 'text', label: 'Advanced Option', placeholder: 'Enter value...' },
          {
            key: 'priority',
            type: 'select',
            label: 'Priority',
            options: [
              { value: 'low', text: 'Low' },
              { value: 'medium', text: 'Medium' },
              { value: 'high', text: 'High' }
            ]
          }
        ]
      }
    ]
  }
};

export const MultilangInTabs: Story = {
  args: {
    modelValue: {
      slug: 'my-page',
      title: { en: 'Page Title', uk: 'Назва сторінки' },
      description: { en: 'Page description', uk: 'Опис сторінки' },
      seo_title: { en: 'SEO Title', uk: 'SEO Заголовок' },
      seo_keywords: { en: 'keyword1, keyword2', uk: 'ключ1, ключ2' }
    },
    isFlatten: true,
    schema: [
      { key: 'slug', type: 'text', label: 'URL Slug', placeholder: 'my-page' },
      {
        type: 'tabs',
        inputs: [
          {
            key: 'content',
            label: 'Content',
            inputs: [
              {
                key: 'title',
                type: 'text',
                label: 'Title',
                multiLang: true,
                availableLanguages: ['en', 'uk'],
                currentLanguage: 'en'
              },
              {
                key: 'description',
                type: 'textarea',
                label: 'Description',
                multiLang: true,
                availableLanguages: ['en', 'uk'],
                currentLanguage: 'en'
              }
            ]
          },
          {
            key: 'seo',
            label: 'SEO',
            inputs: [
              {
                key: 'seo_title',
                type: 'text',
                label: 'Meta Title',
                multiLang: true,
                availableLanguages: ['en', 'uk'],
                currentLanguage: 'en'
              },
              {
                key: 'seo_keywords',
                type: 'text',
                label: 'Keywords',
                multiLang: true,
                availableLanguages: ['en', 'uk'],
                currentLanguage: 'en'
              }
            ]
          }
        ]
      }
    ]
  }
};

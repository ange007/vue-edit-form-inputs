/**
 * Integration tests for structure component combinations
 *
 * Tests complex nesting scenarios:
 * - Columns inside Tabs
 * - Tabs with multilang fields
 * - Section with multilang fields
 * - List inside Tabs
 * - SwitchSection inside Tabs
 * - Sibling structure components (data independence)
 */

import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';
import { waitFor } from '../../helpers/waitFor';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function createWrapper(schema: any[], modelValue: any = {}, extra: Record<string, any> = {}) {
  return mount(EditFormInputs, {
    props: { modelValue, schema, isFlatten: true, ...extra }
  });
}

// ─── Columns inside Tabs ───────────────────────────────────────────────────

describe('Columns inside Tabs', () => {
  const schema = [
    {
      type: 'tabs',
      inputs: [
        {
          key: 'info',
          label: 'Info',
          inputs: [
            {
              type: 'columns',
              items: [
                { size: 6, inputs: [{ key: 'firstName', type: 'text', label: 'First Name' }] },
                { size: 6, inputs: [{ key: 'lastName', type: 'text', label: 'Last Name' }] }
              ]
            }
          ]
        },
        {
          key: 'contact',
          label: 'Contact',
          inputs: [
            {
              type: 'columns',
              items: [
                { size: 6, inputs: [{ key: 'email', type: 'text', label: 'Email' }] },
                { size: 6, inputs: [{ key: 'phone', type: 'text', label: 'Phone' }] }
              ]
            }
          ]
        }
      ]
    }
  ];

  it('initialises with provided data', async () => {
    const wrapper = createWrapper(schema, {
      firstName: 'John',
      lastName: 'Doe',
      email: 'j@example.com',
      phone: '555'
    });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.firstName).toBe('John');
    expect(wrapper.vm.data.lastName).toBe('Doe');
    expect(wrapper.vm.data.email).toBe('j@example.com');
    expect(wrapper.vm.data.phone).toBe('555');
  });

  it('updating one column does not overwrite sibling column data', async () => {
    const wrapper = createWrapper(schema, { firstName: 'John', lastName: 'Doe' });
    await wrapper.vm.$nextTick();

    // Simulate column in "info" tab emitting partial update (only lastName changed)
    wrapper.vm.onInputBase({ firstName: 'John', lastName: 'Smith' });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.firstName).toBe('John');
    expect(wrapper.vm.data.lastName).toBe('Smith');
  });

  it('updating contact tab data preserves info tab data', async () => {
    const wrapper = createWrapper(schema, {
      firstName: 'John',
      lastName: 'Doe',
      email: '',
      phone: ''
    });
    await wrapper.vm.$nextTick();

    // Simulate contact-tab column emitting partial update
    wrapper.vm.onInputBase({ email: 'j@example.com' });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.firstName).toBe('John');
    expect(wrapper.vm.data.lastName).toBe('Doe');
    expect(wrapper.vm.data.email).toBe('j@example.com');
  });

  it('multiple successive column updates accumulate correctly', async () => {
    const wrapper = createWrapper(schema, {});
    await wrapper.vm.$nextTick();

    wrapper.vm.onInputBase({ firstName: 'Alice' });
    await wrapper.vm.$nextTick();

    wrapper.vm.onInputBase({ lastName: 'Wonder' });
    await wrapper.vm.$nextTick();

    wrapper.vm.onInputBase({ email: 'alice@example.com' });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.firstName).toBe('Alice');
    expect(wrapper.vm.data.lastName).toBe('Wonder');
    expect(wrapper.vm.data.email).toBe('alice@example.com');
  });
});

// ─── Tabs with Multilang fields ────────────────────────────────────────────

describe('Tabs with multilang fields', () => {
  const schema = [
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
          key: 'settings',
          label: 'Settings',
          inputs: [{ key: 'slug', type: 'text', label: 'Slug' }]
        }
      ]
    }
  ];

  it('initialises multilang data from modelValue', async () => {
    const wrapper = createWrapper(schema, {
      title: { en: 'Hello', uk: 'Привіт' },
      description: { en: 'Desc', uk: 'Опис' },
      slug: 'my-slug'
    });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.title).toEqual({ en: 'Hello', uk: 'Привіт' });
    expect(wrapper.vm.data.description).toEqual({ en: 'Desc', uk: 'Опис' });
    expect(wrapper.vm.data.slug).toBe('my-slug');
  });

  it('changing language for one multilang field does not affect others', async () => {
    const wrapper = createWrapper(schema, {
      title: { en: 'Hello', uk: 'Привіт' },
      description: { en: 'Desc', uk: 'Опис' }
    });
    await wrapper.vm.$nextTick();

    wrapper.vm.onInputLanguageChange('uk', { getKey: () => 'title' }, 0);
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.inputLanguages.title).toBe('uk');
    // description language should be independent
    expect(wrapper.vm.inputLanguages.description).not.toBe('uk');
  });

  it('multilang data preserved when settings tab emits update', async () => {
    const wrapper = createWrapper(schema, {
      title: { en: 'Hello', uk: 'Привіт' },
      description: { en: 'Desc', uk: 'Опис' },
      slug: ''
    });
    await wrapper.vm.$nextTick();

    // Simulate settings tab emitting slug update
    wrapper.vm.onInputBase({ slug: 'new-slug' });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.title).toEqual({ en: 'Hello', uk: 'Привіт' });
    expect(wrapper.vm.data.description).toEqual({ en: 'Desc', uk: 'Опис' });
    expect(wrapper.vm.data.slug).toBe('new-slug');
  });

  it('updating one language key does not remove other languages', async () => {
    const wrapper = createWrapper(schema, {
      title: { en: 'English', uk: 'Укр' }
    });
    await wrapper.vm.$nextTick();

    // Simulate EFI emitting an update that includes merged multilang for title (en updated)
    wrapper.vm.onInputBase({ title: { en: 'Updated', uk: 'Укр' } });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.title.en).toBe('Updated');
    expect(wrapper.vm.data.title.uk).toBe('Укр');
  });
});

// ─── Section with multilang fields ────────────────────────────────────────

describe('Section with multilang fields', () => {
  const schema = [
    { key: 'name', type: 'text', label: 'Name' },
    {
      type: 'section',
      label: 'SEO',
      inputs: [
        {
          key: 'seo_title',
          type: 'text',
          label: 'SEO Title',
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
  ];

  it('initialises all data including section multilang fields', async () => {
    const wrapper = createWrapper(schema, {
      name: 'My Page',
      seo_title: { en: 'SEO EN', uk: 'SEO UK' },
      seo_keywords: { en: 'kw1, kw2', uk: 'кл1, кл2' }
    });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.name).toBe('My Page');
    expect(wrapper.vm.data.seo_title).toEqual({ en: 'SEO EN', uk: 'SEO UK' });
    expect(wrapper.vm.data.seo_keywords).toEqual({ en: 'kw1, kw2', uk: 'кл1, кл2' });
  });

  it('updating outer field preserves section multilang data', async () => {
    const wrapper = createWrapper(schema, {
      name: 'My Page',
      seo_title: { en: 'SEO EN', uk: 'SEO UK' },
      seo_keywords: { en: 'kw1', uk: 'кл1' }
    });
    await wrapper.vm.$nextTick();

    wrapper.vm.onInputBase({ name: 'Updated Page' });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.name).toBe('Updated Page');
    expect(wrapper.vm.data.seo_title).toEqual({ en: 'SEO EN', uk: 'SEO UK' });
    expect(wrapper.vm.data.seo_keywords).toEqual({ en: 'kw1', uk: 'кл1' });
  });

  it('updating section multilang does not affect outer fields', async () => {
    const wrapper = createWrapper(schema, {
      name: 'Original Name',
      seo_title: { en: '', uk: '' }
    });
    await wrapper.vm.$nextTick();

    wrapper.vm.onInputBase({ seo_title: { en: 'New SEO Title', uk: '' } });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.name).toBe('Original Name');
    expect(wrapper.vm.data.seo_title.en).toBe('New SEO Title');
  });
});

// ─── List inside Tabs ─────────────────────────────────────────────────────

describe('List inside Tabs', () => {
  const schema = [
    {
      type: 'tabs',
      inputs: [
        {
          key: 'main',
          label: 'Main',
          inputs: [{ key: 'title', type: 'text', label: 'Title' }]
        },
        {
          key: 'items',
          label: 'Items',
          inputs: [
            {
              type: 'list',
              key: 'items',
              label: 'Item List',
              allowAdd: true,
              allowDelete: true,
              template: {
                inputs: [{ key: 'text', type: 'text', label: 'Text' }]
              }
            }
          ]
        }
      ]
    }
  ];

  it('initialises with list data', async () => {
    const wrapper = createWrapper(schema, {
      title: 'My Page',
      items: [{ text: 'Item 1' }, { text: 'Item 2' }]
    });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.title).toBe('My Page');
    expect(Array.isArray(wrapper.vm.data.items)).toBe(true);
    expect(wrapper.vm.data.items).toHaveLength(2);
  });

  it('list update does not overwrite main tab data', async () => {
    const wrapper = createWrapper(schema, {
      title: 'Keep This',
      items: []
    });
    await wrapper.vm.$nextTick();

    // Simulate list emitting update
    wrapper.vm.onInputBase({ items: [{ text: 'New Item', _key: 'k1' }] });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.title).toBe('Keep This');
    expect(wrapper.vm.data.items).toHaveLength(1);
    expect(wrapper.vm.data.items[0].text).toBe('New Item');
  });

  it('main tab update does not overwrite list items', async () => {
    const wrapper = createWrapper(schema, {
      title: '',
      items: [{ text: 'Important Item', _key: 'k1' }]
    });
    await wrapper.vm.$nextTick();

    wrapper.vm.onInputBase({ title: 'New Title' });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.title).toBe('New Title');
    expect(wrapper.vm.data.items).toHaveLength(1);
    expect(wrapper.vm.data.items[0].text).toBe('Important Item');
  });

  it('list items update does not affect sibling title field', async () => {
    // Note: onInputBase uses _.merge — replacing items means providing the full new array.
    // An empty [] does not clear existing items due to merge semantics; this tests the
    // important constraint: title field is NOT touched when items change.
    const wrapper = createWrapper(schema, {
      title: 'Keep',
      items: [
        { text: 'Item 1', _key: 'k1' },
        { text: 'Item 2', _key: 'k2' }
      ]
    });
    await wrapper.vm.$nextTick();

    // Replace list items — sibling "title" should remain untouched
    wrapper.vm.onInputBase({
      items: [
        { text: 'Replaced Item', _key: 'k1' },
        { text: 'Item 2', _key: 'k2' }
      ]
    });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.title).toBe('Keep');
    expect(wrapper.vm.data.items[0].text).toBe('Replaced Item');
    expect(wrapper.vm.data.items[1].text).toBe('Item 2');
  });
});

// ─── SwitchSection inside Tabs ────────────────────────────────────────────

describe('SwitchSection inside Tabs', () => {
  const schema = [
    {
      type: 'tabs',
      inputs: [
        {
          key: 'basic',
          label: 'Basic',
          inputs: [{ key: 'name', type: 'text', label: 'Name' }]
        },
        {
          key: 'advanced',
          label: 'Advanced',
          inputs: [
            {
              type: 'switch-section',
              key: 'feature',
              label: 'Enable Feature',
              inputs: [
                { key: 'option1', type: 'text', label: 'Option 1' },
                { key: 'option2', type: 'text', label: 'Option 2' }
              ]
            }
          ]
        }
      ]
    }
  ];

  it('initialises switch-section data', async () => {
    const wrapper = createWrapper(schema, {
      name: 'Test',
      feature: { enabled: true, data: { option1: 'abc', option2: 'def' } }
    });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.name).toBe('Test');
    expect(wrapper.vm.data.feature).toEqual({ enabled: true, data: { option1: 'abc', option2: 'def' } });
  });

  it('switch-section update does not overwrite basic tab data', async () => {
    const wrapper = createWrapper(schema, {
      name: 'Preserved Name',
      feature: { enabled: false, data: {} }
    });
    await wrapper.vm.$nextTick();

    // Simulate switch-section emitting its structure update
    wrapper.vm.onInputBase({ feature: { enabled: true, data: { option1: 'new' } } });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.name).toBe('Preserved Name');
    expect(wrapper.vm.data.feature.enabled).toBe(true);
    expect(wrapper.vm.data.feature.data.option1).toBe('new');
  });

  it('basic tab update does not affect switch-section state', async () => {
    const wrapper = createWrapper(schema, {
      name: '',
      feature: { enabled: true, data: { option1: 'keep' } }
    });
    await wrapper.vm.$nextTick();

    wrapper.vm.onInputBase({ name: 'Updated Name' });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.name).toBe('Updated Name');
    expect(wrapper.vm.data.feature.enabled).toBe(true);
    expect(wrapper.vm.data.feature.data.option1).toBe('keep');
  });

  it('disabling switch-section preserves sibling "name" field', async () => {
    // Note: onInputBase uses _.merge — sending `{ data: {} }` does NOT clear nested
    // fields of an existing object due to merge semantics. This test verifies the
    // important constraint: "name" is never affected by switch-section state changes.
    const wrapper = createWrapper(schema, {
      name: 'Stays',
      feature: { enabled: true, data: { option1: 'val', option2: 'val' } }
    });
    await wrapper.vm.$nextTick();

    // Simulate switch-section emitting a disabled state update
    wrapper.vm.onInputBase({ feature: { enabled: false, data: { option1: 'val', option2: 'val' } } });
    await wrapper.vm.$nextTick();

    // Outer "name" field must not be changed
    expect(wrapper.vm.data.name).toBe('Stays');
    // Switch enabled state should be updated
    expect(wrapper.vm.data.feature.enabled).toBe(false);
  });
});

// ─── Complex nesting: Columns → Tabs → List (TestForm structure schema) ──

describe('Complex nesting - Columns + Tabs + List', () => {
  // Mirrors the TestForm "structure" schema
  const schema = [
    {
      type: 'columns',
      items: [
        { size: 6, inputs: [{ key: 'firstName', type: 'text', label: 'First Name' }] },
        { size: 6, inputs: [{ key: 'lastName', type: 'text', label: 'Last Name' }] }
      ]
    },
    {
      type: 'tabs',
      inputs: [
        {
          key: 'main',
          label: 'Main',
          inputs: [
            { key: 'text', type: 'text', label: 'Text' },
            {
              type: 'columns',
              items: [
                { size: 6, inputs: [{ key: 'number', type: 'number', label: 'Number' }] },
                { size: 6, inputs: [{ key: 'color', type: 'color', label: 'Color' }] }
              ]
            }
          ]
        },
        {
          key: 'list',
          label: 'List',
          inputs: [
            {
              type: 'list',
              key: 'items',
              label: 'Items',
              template: { inputs: [{ key: 'text', type: 'text' }] }
            }
          ]
        }
      ]
    }
  ];

  it('initialises all nested data', async () => {
    const wrapper = createWrapper(schema, {
      firstName: 'John',
      lastName: 'Doe',
      text: 'Hello',
      number: 42,
      color: '#ff0000',
      items: [{ text: 'Item A', _key: 'a' }]
    });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.firstName).toBe('John');
    expect(wrapper.vm.data.lastName).toBe('Doe');
    expect(wrapper.vm.data.text).toBe('Hello');
    expect(wrapper.vm.data.number).toBe(42);
    expect(wrapper.vm.data.color).toBe('#ff0000');
    expect(wrapper.vm.data.items).toHaveLength(1);
  });

  it('top-level columns update preserves tab data', async () => {
    const wrapper = createWrapper(schema, {
      firstName: 'John',
      lastName: 'Doe',
      text: 'Tab Content',
      items: [{ text: 'Keep', _key: 'k1' }]
    });
    await wrapper.vm.$nextTick();

    wrapper.vm.onInputBase({ firstName: 'Jane' });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.firstName).toBe('Jane');
    expect(wrapper.vm.data.lastName).toBe('Doe');
    expect(wrapper.vm.data.text).toBe('Tab Content');
    expect(wrapper.vm.data.items).toHaveLength(1);
  });

  it('inner columns update (inside tab) does not overwrite outer columns', async () => {
    const wrapper = createWrapper(schema, {
      firstName: 'John',
      lastName: 'Doe',
      number: 10,
      color: '#000'
    });
    await wrapper.vm.$nextTick();

    // Simulate inner columns in main tab emitting partial data
    wrapper.vm.onInputBase({ number: 99 });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.firstName).toBe('John');
    expect(wrapper.vm.data.lastName).toBe('Doe');
    expect(wrapper.vm.data.number).toBe(99);
    expect(wrapper.vm.data.color).toBe('#000');
  });

  it('list tab update does not overwrite top-level columns or main tab', async () => {
    const wrapper = createWrapper(schema, {
      firstName: 'John',
      text: 'Tab Text',
      items: []
    });
    await wrapper.vm.$nextTick();

    wrapper.vm.onInputBase({ items: [{ text: 'New Item', _key: 'n1' }] });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.firstName).toBe('John');
    expect(wrapper.vm.data.text).toBe('Tab Text');
    expect(wrapper.vm.data.items).toHaveLength(1);
  });

  it('successive updates across different levels accumulate without data loss', async () => {
    const wrapper = createWrapper(schema, {});
    await wrapper.vm.$nextTick();

    wrapper.vm.onInputBase({ firstName: 'Alice' });
    await wrapper.vm.$nextTick();

    wrapper.vm.onInputBase({ text: 'Content' });
    await wrapper.vm.$nextTick();

    wrapper.vm.onInputBase({ items: [{ text: 'Item', _key: 'i1' }] });
    await wrapper.vm.$nextTick();

    wrapper.vm.onInputBase({ lastName: 'Smith' });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.firstName).toBe('Alice');
    expect(wrapper.vm.data.lastName).toBe('Smith');
    expect(wrapper.vm.data.text).toBe('Content');
    expect(wrapper.vm.data.items).toHaveLength(1);
  });
});

// ─── Sibling structure components data independence ────────────────────────

describe('Sibling structure components - data independence', () => {
  it('two sibling sections do not overwrite each other', async () => {
    const schema = [
      {
        type: 'section',
        label: 'Section A',
        inputs: [{ key: 'fieldA', type: 'text', label: 'Field A' }]
      },
      {
        type: 'section',
        label: 'Section B',
        inputs: [{ key: 'fieldB', type: 'text', label: 'Field B' }]
      }
    ];

    const wrapper = createWrapper(schema, { fieldA: 'A', fieldB: 'B' });
    await wrapper.vm.$nextTick();

    // Section A emits partial update
    wrapper.vm.onInputBase({ fieldA: 'Updated A' });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.fieldA).toBe('Updated A');
    expect(wrapper.vm.data.fieldB).toBe('B');
  });

  it('two sibling Columns components do not overwrite each other', async () => {
    const schema = [
      {
        type: 'columns',
        items: [
          { size: 6, inputs: [{ key: 'col1a', type: 'text' }] },
          { size: 6, inputs: [{ key: 'col1b', type: 'text' }] }
        ]
      },
      {
        type: 'columns',
        items: [
          { size: 6, inputs: [{ key: 'col2a', type: 'text' }] },
          { size: 6, inputs: [{ key: 'col2b', type: 'text' }] }
        ]
      }
    ];

    const wrapper = createWrapper(schema, {
      col1a: 'c1a',
      col1b: 'c1b',
      col2a: 'c2a',
      col2b: 'c2b'
    });
    await wrapper.vm.$nextTick();

    // First columns block emits update
    wrapper.vm.onInputBase({ col1a: 'new-c1a' });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.col1a).toBe('new-c1a');
    expect(wrapper.vm.data.col1b).toBe('c1b');
    expect(wrapper.vm.data.col2a).toBe('c2a');
    expect(wrapper.vm.data.col2b).toBe('c2b');
  });

  it('List and SwitchSection as siblings do not overwrite each other', async () => {
    const schema = [
      {
        type: 'list',
        key: 'items',
        label: 'Items',
        template: { inputs: [{ key: 'name', type: 'text' }] }
      },
      {
        type: 'switch-section',
        key: 'feature',
        label: 'Feature',
        inputs: [{ key: 'opt', type: 'text' }]
      }
    ];

    const wrapper = createWrapper(schema, {
      items: [{ name: 'Item 1', _key: 'k1' }],
      feature: { enabled: false, data: { opt: 'val' } }
    });
    await wrapper.vm.$nextTick();

    // List emits update
    wrapper.vm.onInputBase({
      items: [
        { name: 'Item 1', _key: 'k1' },
        { name: 'Item 2', _key: 'k2' }
      ]
    });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.items).toHaveLength(2);
    expect(wrapper.vm.data.feature).toEqual({ enabled: false, data: { opt: 'val' } });
  });

  it('MultiLangSection and Columns as siblings preserve each others data', async () => {
    const schema = [
      {
        type: 'multilang-section',
        label: 'Content',
        languages: ['en', 'uk'],
        defaultLanguage: 'en',
        inputs: [{ key: 'ml_title', type: 'text', label: 'ML Title' }]
      },
      {
        type: 'columns',
        items: [{ size: 6, inputs: [{ key: 'plainField', type: 'text' }] }]
      }
    ];

    const wrapper = createWrapper(schema, {
      ml_title: { en: 'Hello', uk: 'Привіт' },
      plainField: 'plain'
    });
    await wrapper.vm.$nextTick();
    await waitFor(() => wrapper.findComponent({ name: 'MultiLangSection' }).exists());

    // Columns emits its plain field update
    wrapper.vm.onInputBase({ plainField: 'updated plain' });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.ml_title).toEqual({ en: 'Hello', uk: 'Привіт' });
    expect(wrapper.vm.data.plainField).toBe('updated plain');
  });
});

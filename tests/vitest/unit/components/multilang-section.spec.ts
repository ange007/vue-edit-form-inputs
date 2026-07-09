/**
 * MultiLangSection Component — Integration Tests
 *
 * Covers:
 * 1. Data initialization (wrapped / lang-keyed / flat multilang formats)
 * 2. _syncFromParent — all 3 data formats
 * 3. getLanguageData — correct per-language data
 * 4. onLanguageDataUpdate — updates one language, preserves others
 * 5. emitUpdate — with key (wrapped) and without key (flat)
 * 6. Language switching cycle
 */

import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import MultiLangSection from '../../../../src/components/structure/MultiLangSection/index.vue'

// ─── helpers ────────────────────────────────────────────────────────────────

/**
 * Create a mock `input` schema object (mimics ParsedInput interface).
 * @param key  Schema key, or null/undefined for keyless MLS
 * @param inputs  Array of nested input schemas
 */
function makeMlsInput(key: string | null, inputs: any[] = []) {
  return {
    getKey: () => key,
    getLabel: () => 'Test MLS',
    getOption: (name: string, fallback: any = undefined) => fallback,
    getType: () => 'multilang-section',
    toObject: () => ({ key, inputs, type: 'multilang-section' }),
    isStructure: () => true,
    isDisabled: () => false,
    hasErrors: () => false,
    // For MLS computed `nestedInputs`
    inputs,
  }
}

/** Stub that replaces the async language-selector adapter and child EFI */
const globalStubs = {
  // Replace the async language selector with a simple pass-through
  NativeLanguageSelector: {
    template: '<div class="lang-selector-stub" />',
    props: ['languages', 'currentLanguage', 'languageLabels'],
    emits: ['change'],
  },
  EditFormInputs: {
    template: '<div class="efi-stub" />',
    props: ['modelValue', 'schema', 'options', 'deepLevel'],
    emits: ['update:modelValue', 'update:value', 'update:data'],
  },
}

const DEFAULT_LANGUAGES = ['en', 'uk', 'ru']
const DEFAULT_OPTIONS = { langList: DEFAULT_LANGUAGES }

// ─── tests ──────────────────────────────────────────────────────────────────

describe('MultiLangSection — data() initialization', () => {
  // Note: mounted() adds empty {} for each language in `languages` list.
  // Tests use toMatchObject or limit langList to 2 languages to stay focused.

  it('initializes currentData from wrapped format: { key: { en: {...}, uk: {...} } }', () => {
    const wrapper = mount(MultiLangSection, {
      props: {
        modelValue: {
          content: {
            en: { title: 'EN Title', body: 'EN Body' },
            uk: { title: 'UK Title', body: 'UK Body' },
          },
        },
        input: makeMlsInput('content'),
        options: { langList: ['en', 'uk'] },
      },
      global: { stubs: globalStubs },
    })

    // Use toMatchObject so extra empty lang entries from mounted() don't fail the test
    expect(wrapper.vm.currentData).toMatchObject({
      en: { title: 'EN Title', body: 'EN Body' },
      uk: { title: 'UK Title', body: 'UK Body' },
    })
  })

  it('initializes currentData from lang-keyed format: { en: {...}, uk: {...} }', () => {
    // Parent already extracted the correct slice before passing to MLS
    const wrapper = mount(MultiLangSection, {
      props: {
        modelValue: {
          en: { title: 'EN Title' },
          uk: { title: 'UK Title' },
        },
        input: makeMlsInput('content'),
        options: { langList: ['en', 'uk'] },
      },
      global: { stubs: globalStubs },
    })

    expect(wrapper.vm.currentData).toMatchObject({
      en: { title: 'EN Title' },
      uk: { title: 'UK Title' },
    })
  })

  it('initializes currentData from flat multilang format: { field: { en: v, uk: v } }', () => {
    // MLS without key receives flat field-keyed data from parent
    const wrapper = mount(MultiLangSection, {
      props: {
        modelValue: {
          section_title: { en: 'EN Title', uk: 'UK Title' },
          section_body: { en: 'EN Body', uk: 'UK Body' },
        },
        input: makeMlsInput(null),
        options: { langList: ['en', 'uk'] },
      },
      global: { stubs: globalStubs },
    })

    // Must convert to internal lang-keyed format
    expect(wrapper.vm.currentData).toMatchObject({
      en: { section_title: 'EN Title', section_body: 'EN Body' },
      uk: { section_title: 'UK Title', section_body: 'UK Body' },
    })
  })

  it('initializes empty slots for each language after mount', () => {
    const wrapper = mount(MultiLangSection, {
      props: {
        modelValue: {},
        input: makeMlsInput('content'),
        options: { langList: ['en', 'uk'] },
      },
      global: { stubs: globalStubs },
    })

    // mounted() adds empty objects for all languages
    expect(wrapper.vm.currentData).toMatchObject({ en: {}, uk: {} })
  })
})

// ────────────────────────────────────────────────────────────────────────────

describe('MultiLangSection — _syncFromParent', () => {
  it('updates currentData from wrapped format when prop changes', async () => {
    const wrapper = mount(MultiLangSection, {
      props: {
        modelValue: {},
        input: makeMlsInput('content'),
        options: DEFAULT_OPTIONS,
      },
      global: { stubs: globalStubs },
    })

    await wrapper.setProps({
      modelValue: {
        content: {
          en: { title: 'Updated EN' },
          uk: { title: 'Updated UK' },
        },
      },
    })
    await wrapper.vm.$nextTick()

    expect(wrapper.vm.currentData).toEqual({
      en: { title: 'Updated EN' },
      uk: { title: 'Updated UK' },
    })
  })

  it('updates currentData from flat multilang format when prop changes', async () => {
    const wrapper = mount(MultiLangSection, {
      props: {
        modelValue: {},
        input: makeMlsInput(null),
        options: DEFAULT_OPTIONS,
      },
      global: { stubs: globalStubs },
    })

    await wrapper.setProps({
      modelValue: {
        section_title: { en: 'New EN', uk: 'New UK' },
        section_body: { en: 'Desc EN', uk: 'Desc UK' },
      },
    })
    await wrapper.vm.$nextTick()

    expect(wrapper.vm.currentData).toEqual({
      en: { section_title: 'New EN', section_body: 'Desc EN' },
      uk: { section_title: 'New UK', section_body: 'Desc UK' },
    })
  })

  it('preserves all language data after prop update with same values', async () => {
    const data = { content: { en: { title: 'EN' }, uk: { title: 'UK' } } }
    const wrapper = mount(MultiLangSection, {
      props: {
        modelValue: data,
        input: makeMlsInput('content'),
        options: { langList: ['en', 'uk'] },
      },
      global: { stubs: globalStubs },
    })

    // Update prop with same content
    await wrapper.setProps({ modelValue: { content: { en: { title: 'EN' }, uk: { title: 'UK' } } } })
    await wrapper.vm.$nextTick()

    // Data must still be correct (not cleared or corrupted)
    expect(wrapper.vm.currentData.en.title).toBe('EN')
    expect(wrapper.vm.currentData.uk.title).toBe('UK')
  })
})

// ────────────────────────────────────────────────────────────────────────────

describe('MultiLangSection — getLanguageData', () => {
  it('returns data for the correct language', () => {
    const wrapper = mount(MultiLangSection, {
      props: {
        modelValue: {
          content: {
            en: { title: 'Hello' },
            uk: { title: 'Привіт' },
            ru: { title: 'Привет' },
          },
        },
        input: makeMlsInput('content'),
        options: DEFAULT_OPTIONS,
      },
      global: { stubs: globalStubs },
    })

    expect(wrapper.vm.getLanguageData('en')).toEqual({ title: 'Hello' })
    expect(wrapper.vm.getLanguageData('uk')).toEqual({ title: 'Привіт' })
    expect(wrapper.vm.getLanguageData('ru')).toEqual({ title: 'Привет' })
  })

  it('returns empty object for language without data', () => {
    const wrapper = mount(MultiLangSection, {
      props: {
        modelValue: { content: { en: { title: 'EN' } } },
        input: makeMlsInput('content'),
        options: DEFAULT_OPTIONS,
      },
      global: { stubs: globalStubs },
    })

    expect(wrapper.vm.getLanguageData('uk')).toEqual({})
    expect(wrapper.vm.getLanguageData('de')).toEqual({})
  })
})

// ────────────────────────────────────────────────────────────────────────────

describe('MultiLangSection — onLanguageDataUpdate', () => {
  it('updates one language without overwriting others', async () => {
    const wrapper = mount(MultiLangSection, {
      props: {
        modelValue: {
          content: {
            en: { title: 'EN', body: 'EN Body' },
            uk: { title: 'UK', body: 'UK Body' },
            ru: { title: 'RU', body: 'RU Body' },
          },
        },
        input: makeMlsInput('content'),
        options: DEFAULT_OPTIONS,
      },
      global: { stubs: globalStubs },
    })

    wrapper.vm.onLanguageDataUpdate('en', { title: 'NEW EN', body: 'NEW EN Body' })
    await wrapper.vm.$nextTick()

    // EN updated
    expect(wrapper.vm.currentData.en).toEqual({ title: 'NEW EN', body: 'NEW EN Body' })
    // UK and RU untouched
    expect(wrapper.vm.currentData.uk).toEqual({ title: 'UK', body: 'UK Body' })
    expect(wrapper.vm.currentData.ru).toEqual({ title: 'RU', body: 'RU Body' })
  })

  it('deep-merges partial field updates within a language', async () => {
    const wrapper = mount(MultiLangSection, {
      props: {
        modelValue: {
          content: {
            en: { title: 'EN Title', body: 'EN Body' },
          },
        },
        input: makeMlsInput('content'),
        options: DEFAULT_OPTIONS,
      },
      global: { stubs: globalStubs },
    })

    // Update only `title`, body should remain
    wrapper.vm.onLanguageDataUpdate('en', { title: 'Updated EN Title' })
    await wrapper.vm.$nextTick()

    expect(wrapper.vm.currentData.en.title).toBe('Updated EN Title')
    expect(wrapper.vm.currentData.en.body).toBe('EN Body')
  })

  it('triggers emitUpdate after each language data update', async () => {
    const wrapper = mount(MultiLangSection, {
      props: {
        modelValue: { content: { en: { title: 'EN' }, uk: { title: 'UK' } } },
        input: makeMlsInput('content'),
        options: DEFAULT_OPTIONS,
      },
      global: { stubs: globalStubs },
    })

    wrapper.vm.onLanguageDataUpdate('en', { title: 'NEW EN' })
    await wrapper.vm.$nextTick()

    const emitted = wrapper.emitted('update:modelValue') ||
                    wrapper.emitted('update:data') ||
                    wrapper.emitted('input')
    expect(emitted).toBeTruthy()
  })
})

// ────────────────────────────────────────────────────────────────────────────

describe('MultiLangSection — emitUpdate', () => {
  it('emits data wrapped under key when key is present', async () => {
    const wrapper = mount(MultiLangSection, {
      props: {
        modelValue: {
          content: {
            en: { title: 'EN' },
            uk: { title: 'UK' },
          },
        },
        input: makeMlsInput('content'),
        options: DEFAULT_OPTIONS,
      },
      global: { stubs: globalStubs },
    })

    wrapper.vm.emitUpdate()
    await wrapper.vm.$nextTick()

    // Find any update event
    const emittedData = (
      wrapper.emitted('update:modelValue')?.[0]?.[0] ??
      wrapper.emitted('update:data')?.[0]?.[0] ??
      wrapper.emitted('input')?.[0]?.[0]
    )
    expect(emittedData).toBeDefined()
    expect(emittedData.content).toBeDefined()
    expect(emittedData.content.en).toEqual({ title: 'EN' })
    expect(emittedData.content.uk).toEqual({ title: 'UK' })
    // Should NOT emit under 'undefined' key
    expect(emittedData['undefined']).toBeUndefined()
  })

  it('emits flat field-keyed data when key is absent', async () => {
    const wrapper = mount(MultiLangSection, {
      props: {
        modelValue: {
          section_title: { en: 'EN Title', uk: 'UK Title' },
          section_body: { en: 'EN Body', uk: 'UK Body' },
        },
        input: makeMlsInput(null),
        options: DEFAULT_OPTIONS,
      },
      global: { stubs: globalStubs },
    })

    wrapper.vm.emitUpdate()
    await wrapper.vm.$nextTick()

    const emittedData = (
      wrapper.emitted('update:modelValue')?.[0]?.[0] ??
      wrapper.emitted('update:data')?.[0]?.[0] ??
      wrapper.emitted('input')?.[0]?.[0]
    )
    expect(emittedData).toBeDefined()
    // Should be flat: { section_title: { en: '...', uk: '...' }, ... }
    expect(emittedData.section_title).toEqual({ en: 'EN Title', uk: 'UK Title' })
    expect(emittedData.section_body).toEqual({ en: 'EN Body', uk: 'UK Body' })
    // No undefined key
    expect(emittedData['undefined']).toBeUndefined()
    expect(emittedData['null']).toBeUndefined()
  })
})

// ────────────────────────────────────────────────────────────────────────────

describe('MultiLangSection — language switching', () => {
  it('initializes to first available language on mount', async () => {
    const wrapper = mount(MultiLangSection, {
      props: {
        modelValue: {},
        input: makeMlsInput('content'),
        options: { langList: ['en', 'uk', 'ru'] },
      },
      global: { stubs: globalStubs },
    })

    await wrapper.vm.$nextTick()
    expect(wrapper.vm.currentLanguage).toBe('en')
  })

  it('onLanguageChange updates currentLanguage', async () => {
    const wrapper = mount(MultiLangSection, {
      props: {
        modelValue: {},
        input: makeMlsInput('content'),
        options: DEFAULT_OPTIONS,
      },
      global: { stubs: globalStubs },
    })

    wrapper.vm.onLanguageChange('uk')
    await wrapper.vm.$nextTick()

    expect(wrapper.vm.currentLanguage).toBe('uk')
  })

  it('emits language-changed event with new and previous language', async () => {
    const wrapper = mount(MultiLangSection, {
      props: {
        modelValue: {},
        input: makeMlsInput('content'),
        options: DEFAULT_OPTIONS,
      },
      global: { stubs: globalStubs },
    })
    await wrapper.vm.$nextTick()
    const initialLang = wrapper.vm.currentLanguage

    wrapper.vm.onLanguageChange('uk')
    await wrapper.vm.$nextTick()

    const emitted = wrapper.emitted('language-changed')
    expect(emitted).toBeTruthy()
    expect(emitted![emitted!.length - 1][0]).toEqual({
      language: 'uk',
      previousLanguage: initialLang,
    })
  })

  it('data from all languages is preserved after multiple language switches', async () => {
    const wrapper = mount(MultiLangSection, {
      props: {
        modelValue: {
          content: {
            en: { title: 'EN' },
            uk: { title: 'UK' },
            ru: { title: 'RU' },
          },
        },
        input: makeMlsInput('content'),
        options: DEFAULT_OPTIONS,
      },
      global: { stubs: globalStubs },
    })

    // Switch between languages and update data for each
    wrapper.vm.onLanguageChange('en')
    wrapper.vm.onLanguageDataUpdate('en', { title: 'Updated EN' })
    await wrapper.vm.$nextTick()

    wrapper.vm.onLanguageChange('uk')
    wrapper.vm.onLanguageDataUpdate('uk', { title: 'Updated UK' })
    await wrapper.vm.$nextTick()

    wrapper.vm.onLanguageChange('ru')
    wrapper.vm.onLanguageDataUpdate('ru', { title: 'Updated RU' })
    await wrapper.vm.$nextTick()

    // All languages preserved
    expect(wrapper.vm.currentData.en.title).toBe('Updated EN')
    expect(wrapper.vm.currentData.uk.title).toBe('Updated UK')
    expect(wrapper.vm.currentData.ru.title).toBe('Updated RU')
  })
})

// ────────────────────────────────────────────────────────────────────────────

describe('MultiLangSection — full round-trip (init → update → emit)', () => {
  it('CRITICAL: initializing from wrapped data, updating EN, preserves UK and RU', async () => {
    const wrapper = mount(MultiLangSection, {
      props: {
        modelValue: {
          content: {
            en: { title: 'Original EN', body: 'EN Body' },
            uk: { title: 'Original UK', body: 'UK Body' },
            ru: { title: 'Original RU', body: 'RU Body' },
          },
        },
        input: makeMlsInput('content'),
        options: DEFAULT_OPTIONS,
      },
      global: { stubs: globalStubs },
    })

    // Simulate child EFI emitting for EN
    wrapper.vm.onLanguageDataUpdate('en', { title: 'New EN', body: 'New EN Body' })
    await wrapper.vm.$nextTick()

    // EN updated, others untouched
    expect(wrapper.vm.currentData.en).toEqual({ title: 'New EN', body: 'New EN Body' })
    expect(wrapper.vm.currentData.uk).toEqual({ title: 'Original UK', body: 'UK Body' })
    expect(wrapper.vm.currentData.ru).toEqual({ title: 'Original RU', body: 'RU Body' })

    // The emitted data wraps correctly under key
    const emittedData = (
      wrapper.emitted('update:modelValue')?.[0]?.[0] ??
      wrapper.emitted('update:data')?.[0]?.[0] ??
      wrapper.emitted('input')?.[0]?.[0]
    )
    expect(emittedData?.content?.en).toEqual({ title: 'New EN', body: 'New EN Body' })
    expect(emittedData?.content?.uk).toEqual({ title: 'Original UK', body: 'UK Body' })
    expect(emittedData?.content?.ru).toEqual({ title: 'Original RU', body: 'RU Body' })
  })

  it('CRITICAL: flat format — updating one field preserves all fields and all languages', async () => {
    const wrapper = mount(MultiLangSection, {
      props: {
        modelValue: {
          section_title: { en: 'EN Title', uk: 'UK Title' },
          section_body: { en: 'EN Body', uk: 'UK Body' },
        },
        input: makeMlsInput(null),
        options: { langList: ['en', 'uk'] },
      },
      global: { stubs: globalStubs },
    })

    // Update only section_title for EN
    wrapper.vm.onLanguageDataUpdate('en', { section_title: 'New EN Title' })
    await wrapper.vm.$nextTick()

    // section_body must still be in EN data
    expect(wrapper.vm.currentData.en.section_title).toBe('New EN Title')
    expect(wrapper.vm.currentData.en.section_body).toBe('EN Body')
    // UK untouched
    expect(wrapper.vm.currentData.uk.section_title).toBe('UK Title')
    expect(wrapper.vm.currentData.uk.section_body).toBe('UK Body')

    // Emitted flat format
    const emittedData = (
      wrapper.emitted('update:modelValue')?.[0]?.[0] ??
      wrapper.emitted('update:data')?.[0]?.[0] ??
      wrapper.emitted('input')?.[0]?.[0]
    )
    expect(emittedData?.section_title).toEqual({ en: 'New EN Title', uk: 'UK Title' })
    expect(emittedData?.section_body).toEqual({ en: 'EN Body', uk: 'UK Body' })
  })
})

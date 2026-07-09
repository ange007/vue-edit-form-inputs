import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import LanguageSelector from '../../../../src/components/common/LanguageSelector.vue'

describe('LanguageSelector', () => {
  describe('Rendering', () => {
    it('renders a select element', () => {
      const wrapper = mount(LanguageSelector, {
        props: { modelValue: 'en' }
      })
      expect(wrapper.find('select').exists()).toBe(true)
    })

    it('renders default options when none provided', () => {
      const wrapper = mount(LanguageSelector, {
        props: { modelValue: 'en' }
      })
      const options = wrapper.findAll('option')
      expect(options.length).toBe(2) // en, uk defaults
    })

    it('renders provided object options', () => {
      const wrapper = mount(LanguageSelector, {
        props: {
          modelValue: 'en',
          options: [
            { value: 'en', text: 'English' },
            { value: 'de', text: 'Deutsch' }
          ]
        }
      })
      const options = wrapper.findAll('option')
      expect(options.length).toBe(2)
      expect(options[0].text()).toBe('English')
      expect(options[1].text()).toBe('Deutsch')
    })

    it('converts string options to {value, text} objects', () => {
      const wrapper = mount(LanguageSelector, {
        props: {
          modelValue: 'en',
          options: ['en', 'uk', 'de']
        }
      })
      const options = wrapper.findAll('option')
      expect(options.length).toBe(3)
      expect(options[0].text()).toBe('EN')
      expect(options[1].text()).toBe('UK')
      expect(options[2].text()).toBe('DE')
    })

    it('has the selected option matching modelValue', () => {
      const wrapper = mount(LanguageSelector, {
        props: {
          modelValue: 'uk',
          options: ['en', 'uk', 'ru']
        }
      })
      expect((wrapper.find('select').element as HTMLSelectElement).value).toBe('uk')
    })
  })

  describe('Events', () => {
    it('emits update:modelValue when selection changes', async () => {
      const wrapper = mount(LanguageSelector, {
        props: {
          modelValue: 'en',
          options: ['en', 'uk', 'ru']
        }
      })
      await wrapper.find('select').setValue('uk')
      const emitted = wrapper.emitted('update:modelValue')
      expect(emitted).toBeTruthy()
      expect(emitted![0][0]).toBe('uk')
    })

    it('emits input for Vue 2 v-model compatibility', async () => {
      const wrapper = mount(LanguageSelector, {
        props: {
          modelValue: 'en',
          options: ['en', 'uk']
        }
      })
      await wrapper.find('select').setValue('uk')
      expect(wrapper.emitted('input')).toBeTruthy()
      expect(wrapper.emitted('input')![0][0]).toBe('uk')
    })

    it('emits both events with the same value', async () => {
      const wrapper = mount(LanguageSelector, {
        props: {
          modelValue: 'en',
          options: ['en', 'uk', 'ru']
        }
      })
      await wrapper.find('select').setValue('ru')
      expect(wrapper.emitted('update:modelValue')![0][0]).toBe('ru')
      expect(wrapper.emitted('input')![0][0]).toBe('ru')
    })
  })

  describe('CSS classes', () => {
    it('applies size and position to class', () => {
      const wrapper = mount(LanguageSelector, {
        props: {
          modelValue: 'en',
          size: 'sm',
          position: 'prepend'
        }
      })
      const el = wrapper.find('select')
      expect(el.classes()).toContain('language-selector-sm')
      expect(el.classes()).toContain('language-selector-prepend')
    })

    it('applies default size and position classes', () => {
      const wrapper = mount(LanguageSelector, {
        props: { modelValue: 'en' }
      })
      const el = wrapper.find('select')
      expect(el.classes()).toContain('language-selector-md')
      expect(el.classes()).toContain('language-selector-append')
    })
  })
})

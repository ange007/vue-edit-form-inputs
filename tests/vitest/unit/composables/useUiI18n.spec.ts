/**
 * Tests for useUiI18n — UI translation helper for input/structure components.
 *
 * Verifies:
 * - Standalone fallback when no EFI provider exists
 * - Built-in en defaults for UI namespace
 * - Provider/inject integration via EditFormInputs
 * - Consumer override via EFI `messages` prop
 * - Plugin-registered messages merge into EFI i18n
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { useUiI18n, EFI_I18N_INJECTION_KEY } from '../../../../src/composables/useUiI18n';
import { useFormI18n } from '../../../../src/composables/useFormI18n';
import { pluginRegistry } from '../../../../src/core/PluginRegistry';

// Component-mount tests use @vue/test-utils v2 (Vue 3 API) which is incompatible with
// the Vue 2 harness (test-utils v1). These render tests run in the Vue 3 suite only;
// the pure-logic pluginRegistry tests below still run under both. See vitest.config.vue2.ts.
describe.skipIf(process.env.VUE_ENV === 'vue2')('useUiI18n', () => {
  describe('standalone fallback (no provider)', () => {
    it('returns t() that resolves built-in en defaults', () => {
      const Child = defineComponent({
        setup() {
          const i18n = useUiI18n();

          return { i18n };
        },
        render() {
          return h('span', this.i18n.t('gradient.removeStop'));
        }
      });

      const wrapper = mount(Child);

      expect(wrapper.text()).toBe('Remove stop');
    });

    it('returns key as-is for unknown ui keys', () => {
      const Child = defineComponent({
        setup() {
          const i18n = useUiI18n();

          return { i18n };
        },
        render() {
          return h('span', this.i18n.t('totally.unknown.key'));
        }
      });

      const wrapper = mount(Child);

      expect(wrapper.text()).toBe('totally.unknown.key');
    });

    it('resolves all gradient + image + colorPalette UI keys from built-in en', () => {
      const Child = defineComponent({
        setup() {
          const i18n = useUiI18n();

          return { i18n };
        },
        render() {
          return h('div', [
            h('span', { class: 'g1' }, this.i18n.t('gradient.type')),
            h('span', { class: 'g2' }, this.i18n.t('gradient.addStop')),
            h('span', { class: 'i1' }, this.i18n.t('image.upload')),
            h('span', { class: 'cp1' }, this.i18n.t('colorPalette.theme'))
          ]);
        }
      });

      const wrapper = mount(Child);

      expect(wrapper.find('.g1').text()).toBe('Type');
      expect(wrapper.find('.g2').text()).toBe('+ Add stop');
      expect(wrapper.find('.i1').text()).toBe('Upload');
      expect(wrapper.find('.cp1').text()).toBe('Theme');
    });

    it('interpolates positional params (selectSearch.removeChip)', () => {
      const Child = defineComponent({
        setup() {
          const i18n = useUiI18n();

          return { i18n };
        },
        render() {
          return h('span', this.i18n.t('selectSearch.removeChip', ['Ukraine']));
        }
      });

      const wrapper = mount(Child);

      expect(wrapper.text()).toBe('Remove Ukraine');
    });
  });

  describe('with provider (EFI parent)', () => {
    it('inherits injected formI18n instance', () => {
      const Parent = defineComponent({
        setup() {
          const formI18n = useFormI18n({ locale: 'uk', fallback: 'en' });

          formI18n.addMessages('uk', { 'gradient.removeStop': 'Видалити стоп' });

          return { formI18n };
        },
        provide() {
          return { [EFI_I18N_INJECTION_KEY]: this.formI18n };
        },
        render() {
          return h(Child);
        }
      });

      const Child = defineComponent({
        setup() {
          const i18n = useUiI18n();

          return { i18n };
        },
        render() {
          return h('span', this.i18n.t('gradient.removeStop'));
        }
      });

      const wrapper = mount(Parent);

      expect(wrapper.text()).toBe('Видалити стоп');
    });

    it('updates child render reactively when parent locale changes', async () => {
      const Parent = defineComponent({
        setup() {
          const formI18n = useFormI18n({ locale: 'en', fallback: 'en' });

          formI18n.addMessages('uk', { 'gradient.addStop': '+ Додати стоп' });

          return { formI18n };
        },
        provide() {
          return { [EFI_I18N_INJECTION_KEY]: this.formI18n };
        },
        methods: {
          switchUk() {
            this.formI18n.setLocale('uk');
          }
        },
        render() {
          return h(Child);
        }
      });

      const Child = defineComponent({
        setup() {
          const i18n = useUiI18n();

          return { i18n };
        },
        render() {
          // Reading i18n.locale.value forces reactivity tracking
          // eslint-disable-next-line no-unused-expressions
          this.i18n.locale.value;

          return h('span', this.i18n.t('gradient.addStop'));
        }
      });

      const wrapper = mount(Parent);

      expect(wrapper.text()).toBe('+ Add stop');

      (wrapper.vm as any).switchUk();
      await wrapper.vm.$nextTick();

      expect(wrapper.text()).toBe('+ Додати стоп');
    });
  });
});

describe('pluginRegistry — i18n integration', () => {
  beforeEach(() => {
    pluginRegistry.clear();
  });

  afterEach(() => {
    pluginRegistry.clear();
  });

  it('stores plugin.messages on register', () => {
    pluginRegistry.register({
      name: 'CodeEditor',
      type: 'code',
      component: { template: '<div />' } as any,
      messages: {
        en: { 'codeEditor.javascript': 'JavaScript' },
        uk: { 'codeEditor.javascript': 'Джава Скріпт' }
      }
    });

    const plugin = pluginRegistry.getPlugin('code');

    expect(plugin?.messages?.en?.['codeEditor.javascript']).toBe('JavaScript');
    expect(plugin?.messages?.uk?.['codeEditor.javascript']).toBe('Джава Скріпт');
  });

  it('collectMessages merges all plugin messages across locales', () => {
    pluginRegistry.register({
      name: 'CodeEditor',
      type: 'code',
      component: { template: '<div />' } as any,
      messages: {
        en: { 'codeEditor.javascript': 'JavaScript' },
        uk: { 'codeEditor.javascript': 'Джава Скріпт' }
      }
    });

    pluginRegistry.register({
      name: 'RichEditor',
      type: 'editor',
      component: { template: '<div />' } as any,
      messages: {
        en: { 'richEditor.bold': 'Bold' },
        uk: { 'richEditor.bold': 'Жирний' }
      }
    });

    const merged = pluginRegistry.collectMessages();

    expect(merged.en?.['codeEditor.javascript']).toBe('JavaScript');
    expect(merged.en?.['richEditor.bold']).toBe('Bold');
    expect(merged.uk?.['codeEditor.javascript']).toBe('Джава Скріпт');
    expect(merged.uk?.['richEditor.bold']).toBe('Жирний');
  });

  it('collectMessages returns empty object when no plugins registered', () => {
    const merged = pluginRegistry.collectMessages();

    expect(merged).toEqual({});
  });

  it('collectMessages skips plugins without messages field', () => {
    pluginRegistry.register({
      name: 'NoI18nPlugin',
      type: 'foo',
      component: { template: '<div />' } as any
    });

    const merged = pluginRegistry.collectMessages();

    expect(merged).toEqual({});
  });
});

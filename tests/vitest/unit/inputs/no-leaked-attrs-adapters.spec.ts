/**
 * Internal props and adapter-only props must not reach the DOM as HTML attributes on any input type under any
 * adapter: an input's `index.vue` forwards its attrs to an adapter component, and what that component does not
 * declare falls through onto the framework control. Host attributes (`aria-*`, `class`, ...) must still arrive.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { makeVuetify, warmVuetify } from '../../helpers/vuetify';
import { mountForm } from '../../helpers/mountForm';
import { INPUT_TYPES } from '../../../../src/components/inputs';
import { withoutLeakedAttrs } from '../../../../src/adapters/lazyAdapter';
import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import '../../../../src/entries/adapters/vuetify3';
import '../../../../src/entries/adapters/tailwind';
import '../../../../src/entries/adapters/bootstrap-vue3';

beforeAll(warmVuetify, 120000);

const items = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', text: 'Beta' }
];
const FORBIDDEN = [
  'options',
  'no-options-text',
  'current-language',
  'adapter',
  'error-id',
  'field-key',
  'fieldkey',
  'input',
  'ui-adapter',
  'request-params',
  'deep-level',
  'rules'
];
const WITH_ITEMS = ['select', 'radio', 'checkbox-group', 'button-toggle-group', 'combobox'];
const ADAPTERS = ['native', 'bootstrap3', 'tailwind', 'vuetify3'];

const schema = Object.keys(INPUT_TYPES).map(type => ({
  type,
  key: `f_${type.replace(/-/g, '_')}`,
  label: type,
  ...(WITH_ITEMS.includes(type) ? { items } : {})
}));

const mountOn = async (adapter: string, fields: any[]) => {
  const wrapper: any = await mountForm(
    fields,
    { modelValue: {}, uiAdapter: adapter },
    undefined,
    adapter === 'vuetify3' ? { plugins: [makeVuetify()] } : undefined
  );

  // adapter components load lazily
  for (let i = 0; i < 10; i++) {
    await new Promise(resolve => setTimeout(resolve, 50));
  }

  return wrapper;
};

describe.each(ADAPTERS)('no internal attribute reaches the DOM (%s)', adapter => {
  it('no element has an internal-prop attribute or an [object Object] value, on every input type', async () => {
    const wrapper = await mountOn(adapter, schema);
    const root = wrapper.element as HTMLElement;
    const offenders: string[] = [];

    for (const el of [root, ...Array.from(root.querySelectorAll<HTMLElement>('*'))]) {
      for (const attr of Array.from(el.attributes)) {
        if (attr.value.includes('[object Object]') || FORBIDDEN.includes(attr.name)) {
          const owner = el.closest('[data-input-type]') as HTMLElement | null;
          offenders.push(
            `<${el.tagName.toLowerCase()} ${attr.name}="${attr.value.slice(0, 40)}"> in ${owner?.dataset.inputType ?? 'form'}`
          );
        }
      }
    }

    expect(offenders).toEqual([]);
    expect(root.querySelectorAll('.form-input-wrapper').length).toBe(schema.length);
  }, 120000);

  it.each(['text', 'select'])('%s: aria-required and aria-describedby (error) still reach the control', async type => {
    const field = {
      type,
      key: 'f',
      label: 'F',
      rules: 'required',
      helpText: 'Hint',
      ...(type === 'select' ? { items } : {})
    };
    const wrapper = await mountOn(adapter, [field]);

    await wrapper.vm.validate();
    await new Promise(resolve => setTimeout(resolve, 100));
    const root = wrapper.element as HTMLElement;
    const control = root.querySelector('select:not([hidden]), input:not([type="hidden"]), textarea') as HTMLElement;

    expect(control).not.toBeNull();
    expect(
      control.getAttribute('aria-required') ?? control.closest('[aria-required="true"]')?.getAttribute('aria-required')
    ).toBe('true');
    // only the native text and number adapters wire the error to the control today
    if (adapter === 'native' && type === 'text') {
      expect(control.getAttribute('aria-describedby')).toBeTruthy();
    }
  });
});

describe('withoutLeakedAttrs', () => {
  const Inner = defineComponent({
    props: { modelValue: String, rules: Array },
    emits: ['change'],
    render() {
      return h('input', { value: this.modelValue });
    }
  });

  it('drops undeclared adapter-only attrs, keeps declared props, host attrs and listeners', async () => {
    let changed = 0;
    const wrapper = mount(withoutLeakedAttrs(Inner) as any, {
      attrs: {
        modelValue: 'v',
        rules: [],
        options: [{}],
        'no-options-text': 'x',
        'error-id': 'e',
        adapter: 'native',
        class: 'host',
        id: 'i',
        name: 'n',
        placeholder: 'p',
        'data-x': '1',
        'aria-required': 'true',
        'aria-describedby': 'd',
        required: '',
        disabled: '',
        readonly: '',
        onChange: () => {
          changed++;
        }
      }
    });
    const el = wrapper.element as HTMLElement;

    expect(['options', 'no-options-text', 'error-id', 'adapter'].filter(n => el.hasAttribute(n))).toEqual([]);
    for (const name of [
      'id',
      'name',
      'placeholder',
      'data-x',
      'aria-required',
      'aria-describedby',
      'required',
      'disabled',
      'readonly'
    ]) {
      expect(el.hasAttribute(name), name).toBe(true);
    }

    expect(el.classList.contains('host')).toBe(true);
    expect((wrapper.findComponent(Inner).props() as any).rules).toEqual([]);
    wrapper.findComponent(Inner).vm.$emit('change');
    expect(changed).toBe(1);
  });
});

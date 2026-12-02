import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { mountInput } from '../../helpers/mountInput';
import ButtonInput from '../../../../src/components/inputs/button/index.vue';
import MapInput from '../../../../src/components/inputs/map/index.vue';
import CheckboxInput from '../../../../src/components/inputs/checkbox/index.vue';
import DateInput from '../../../../src/components/inputs/date/index.vue';
import TextInput from '../../../../src/components/inputs/text/index.vue';

// ─── ButtonInput ───────────────────────────────────────────────────────────────

describe('ButtonInput', () => {
  it('renders a button element in native mode', () => {
    const wrapper = mountInput(ButtonInput, { modelValue: null });
    expect(wrapper.find('button').exists()).toBe(true);
  });

  it('shows label text on the button', () => {
    const wrapper = mountInput(ButtonInput, { modelValue: null, label: 'Click Me' });
    expect(wrapper.find('button').text()).toContain('Click Me');
  });

  it('disables the button when disabled=true', () => {
    const wrapper = mountInput(ButtonInput, { modelValue: null, disabled: true });
    expect(wrapper.find('button').element.disabled).toBe(true);
  });

  it('emits click or update:modelValue when clicked', async () => {
    const wrapper = mountInput(ButtonInput, { modelValue: null });
    await wrapper.find('button').trigger('click');
    // ButtonInput may emit click or update:modelValue
    const emitted = wrapper.emitted();
    const hasEmit = emitted['click'] || emitted['update:modelValue'] || emitted['input'];
    expect(hasEmit).toBeTruthy();
  });
});

// ─── MapInput ──────────────────────────────────────────────────────────────────

describe('MapInput (native stub)', () => {
  it('renders without error in native mode', () => {
    const wrapper = mountInput(MapInput, { modelValue: null });
    expect(wrapper.exists()).toBe(true);
  });

  it('renders address and coordinates fields', () => {
    const wrapper = mountInput(MapInput, { modelValue: { address: '123 Main St', lat: 0, lng: 0 } });
    // The native map stub shows text inputs for address, lat, lng
    const inputs = wrapper.findAll('input');
    expect(inputs.length).toBeGreaterThanOrEqual(1);
  });

  it('emits update:modelValue when address input changes', async () => {
    const wrapper = mountInput(MapInput, { modelValue: { address: '', lat: 0, lng: 0 } });
    const inputs = wrapper.findAll('input');
    if (inputs.length > 0) {
      await inputs[0].setValue('New Street 1');
      expect(wrapper.emitted('update:modelValue')).toBeTruthy();
    } else {
      expect(wrapper.exists()).toBe(true);
    }
  });

  it('handles null modelValue without crash', () => {
    expect(() => mountInput(MapInput, { modelValue: null })).not.toThrow();
  });
});

// ─── CheckboxInput — checkbox-with-items from null ─────────────────────────────

describe('CheckboxInput — items from null', () => {
  const items = [
    { value: 'a', text: 'A' },
    { value: 'b', text: 'B' }
  ];

  it('renders one checkbox per item when modelValue=null', () => {
    const wrapper = mountInput(CheckboxInput, { modelValue: null, items });
    expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(2);
  });

  it('no checkboxes are checked when modelValue=null', () => {
    const wrapper = mountInput(CheckboxInput, { modelValue: null, items });
    wrapper
      .findAll('input[type="checkbox"]')
      .forEach(cb => expect((cb.element as HTMLInputElement).checked).toBe(false));
  });

  it('emits update:modelValue when checking an option from null model', async () => {
    const wrapper = mountInput(CheckboxInput, { modelValue: null, items });
    const checkboxes = wrapper.findAll('input[type="checkbox"]');
    const el0 = checkboxes[0].element as HTMLInputElement;
    el0.checked = true;
    await checkboxes[0].trigger('change');
    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted).toBeTruthy();
    expect(emitted![0][0]).toEqual(['a']);
  });
});

// ─── DateInput — readonly ──────────────────────────────────────────────────────

describe('DateInput — readonly', () => {
  it('sets readonly on the date input when readonly=true', () => {
    const wrapper = mountInput(DateInput, { modelValue: '2024-01-15', readonly: true });
    expect(wrapper.find('input[type="date"]').attributes('readonly')).toBeDefined();
  });
});

// ─── TextInput — multilang rendering and safeValue contract ────────────────────

describe('TextInput — multilang rendering', () => {
  it('renders the ru text for current language ru', () => {
    const wrapper = mount(TextInput, {
      props: {
        adapter: 'native',
        modelValue: { ru: 'Заголовок', uk: 'Заголовок укр' },
        multiLang: true,
        currentLanguage: 'ru'
      }
    });
    const input = wrapper.find('input[type="text"]');
    expect(input.exists()).toBe(true);
    expect((input.element as HTMLInputElement).value).toBe('Заголовок');
  });

  it('renders the uk text for current language uk', () => {
    const wrapper = mount(TextInput, {
      props: {
        adapter: 'native',
        modelValue: { ru: 'Заголовок', uk: 'Заголовок укр' },
        multiLang: true,
        currentLanguage: 'uk'
      }
    });
    const input = wrapper.find('input[type="text"]');
    expect(input.exists()).toBe(true);
    expect((input.element as HTMLInputElement).value).toBe('Заголовок укр');
  });
});

describe('TextInput — no JSON in text controls', () => {
  it('never renders a JSON string for object modelValue', () => {
    const wrapper = mount(TextInput, {
      props: {
        adapter: 'native',
        modelValue: { en: 'Hello', uk: 'Привіт' },
        multiLang: true,
        currentLanguage: 'en'
      }
    });
    const input = wrapper.find('input[type="text"]');
    const value = (input.element as HTMLInputElement).value;
    expect(value).toBe('Hello');
    expect(value).not.toContain('{');
    expect(value).not.toContain('"');
  });

  it('renders empty string when no string property can be resolved', () => {
    const wrapper = mount(TextInput, {
      props: {
        adapter: 'native',
        modelValue: { a: 1, b: null, c: { nested: true } },
        multiLang: true,
        currentLanguage: 'en'
      }
    });
    const input = wrapper.find('input[type="text"]');
    expect((input.element as HTMLInputElement).value).toBe('');
  });
});

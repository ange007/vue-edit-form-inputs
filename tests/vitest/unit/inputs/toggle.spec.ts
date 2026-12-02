import { describe, it, expect } from 'vitest';
import { mountInput, expectEmit } from '../../helpers/mountInput';
import CheckboxInput from '../../../../src/components/inputs/checkbox/index.vue';
import SwitchInput from '../../../../src/components/inputs/switch/index.vue';
import RadioInput from '../../../../src/components/inputs/radio/index.vue';

// ─── CheckboxInput ─────────────────────────────────────────────────────────────

describe('CheckboxInput', () => {
  it('renders a checkbox input in native mode', () => {
    const wrapper = mountInput(CheckboxInput, { modelValue: false });
    const input = wrapper.find('input[type="checkbox"]');
    expect(input.exists()).toBe(true);
    expect(input.element.checked).toBe(false);
  });

  it('renders checked when modelValue=true', () => {
    const wrapper = mountInput(CheckboxInput, { modelValue: true });
    expect(wrapper.find('input[type="checkbox"]').element.checked).toBe(true);
  });

  it('emits update:modelValue=true when user checks it', async () => {
    const wrapper = mountInput(CheckboxInput, { modelValue: false });
    const input = wrapper.find('input[type="checkbox"]');
    await input.setChecked(true);
    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted).toBeTruthy();
    expect(emitted![0][0]).toBe(true);
  });

  it('emits update:modelValue=false when user unchecks it', async () => {
    const wrapper = mountInput(CheckboxInput, { modelValue: true });
    const input = wrapper.find('input[type="checkbox"]');
    await input.setChecked(false);
    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted).toBeTruthy();
    expect(emitted![0][0]).toBe(false);
  });

  it('disables the checkbox when disabled=true', () => {
    const wrapper = mountInput(CheckboxInput, { modelValue: false, disabled: true });
    expect(wrapper.find('input').element.disabled).toBe(true);
  });
});

// ─── SwitchInput ───────────────────────────────────────────────────────────────

describe('SwitchInput', () => {
  it('renders a checkbox-based switch in native mode', () => {
    const wrapper = mountInput(SwitchInput, { modelValue: false });
    const input = wrapper.find('input[type="checkbox"]');
    expect(input.exists()).toBe(true);
  });

  it('reflects modelValue=true as checked', () => {
    const wrapper = mountInput(SwitchInput, { modelValue: true });
    expect(wrapper.find('input[type="checkbox"]').element.checked).toBe(true);
  });

  it('emits update:modelValue on toggle', async () => {
    const wrapper = mountInput(SwitchInput, { modelValue: false });
    await wrapper.find('input[type="checkbox"]').setChecked(true);
    expect(wrapper.emitted('update:modelValue')).toBeTruthy();
  });

  it('disables the switch when disabled=true', () => {
    const wrapper = mountInput(SwitchInput, { modelValue: false, disabled: true });
    expect(wrapper.find('input').element.disabled).toBe(true);
  });
});

// ─── RadioInput ────────────────────────────────────────────────────────────────

const radioOptions = [
  { value: 'a', text: 'Option A' },
  { value: 'b', text: 'Option B' },
  { value: 'c', text: 'Option C' }
];

describe('RadioInput', () => {
  it('renders one radio button per option', () => {
    const wrapper = mountInput(RadioInput, { modelValue: 'a', items: radioOptions });
    const radios = wrapper.findAll('input[type="radio"]');
    expect(radios).toHaveLength(3);
  });

  it('checks the radio matching modelValue', () => {
    const wrapper = mountInput(RadioInput, { modelValue: 'b', items: radioOptions });
    const radios = wrapper.findAll('input[type="radio"]');
    expect(radios[1].element.checked).toBe(true);
  });

  it('emits update:modelValue when option selected', async () => {
    const wrapper = mountInput(RadioInput, { modelValue: 'a', items: radioOptions });
    const radios = wrapper.findAll('input[type="radio"]');
    await radios[2].setChecked(true);
    expect(wrapper.emitted('update:modelValue')).toBeTruthy();
  });

  it('disables all radios when disabled=true', () => {
    const wrapper = mountInput(RadioInput, { modelValue: 'a', items: radioOptions, disabled: true });
    const radios = wrapper.findAll('input[type="radio"]');
    radios.forEach(r => expect(r.element.disabled).toBe(true));
  });
});

import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ButtonToggleGroupInput from '../../../../src/components/inputs/button-toggle-group/index.vue';

const buttons = [
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B' },
  { value: 'c', label: 'C' }
];

describe('ButtonToggleGroupInput — rendering', () => {
  it('renders one button per item', () => {
    const w = mount(ButtonToggleGroupInput, { props: { buttons, modelValue: null } });
    expect(w.findAll('.btn-toggle')).toHaveLength(3);
  });

  it('renders labels', () => {
    const w = mount(ButtonToggleGroupInput, { props: { buttons, modelValue: null } });
    expect(w.text()).toContain('A');
    expect(w.text()).toContain('B');
    expect(w.text()).toContain('C');
  });

  it('marks pressed button (single-select)', () => {
    const w = mount(ButtonToggleGroupInput, { props: { buttons, modelValue: 'b', multiple: false } });
    const pressed = w.findAll('.btn-toggle--pressed');
    expect(pressed).toHaveLength(1);
    expect(pressed[0].text()).toContain('B');
  });

  it('marks multiple pressed buttons (multi-select)', () => {
    const w = mount(ButtonToggleGroupInput, { props: { buttons, modelValue: ['a', 'c'], multiple: true } });
    expect(w.findAll('.btn-toggle--pressed')).toHaveLength(2);
  });

  it('applies vertical class when vertical=true', () => {
    const w = mount(ButtonToggleGroupInput, { props: { buttons, vertical: true, modelValue: null } });
    expect(w.classes()).toContain('btn-toggle-group--vertical');
  });

  it('aria-pressed reflects state', () => {
    const w = mount(ButtonToggleGroupInput, { props: { buttons, modelValue: 'a' } });
    const btns = w.findAll('.btn-toggle');
    expect(btns[0].attributes('aria-pressed')).toBe('true');
    expect(btns[1].attributes('aria-pressed')).toBe('false');
  });
});

describe('ButtonToggleGroupInput — single-select', () => {
  it('emits selected value on click', async () => {
    const w = mount(ButtonToggleGroupInput, { props: { buttons, modelValue: null } });
    await w.findAll('.btn-toggle')[1].trigger('click');
    const emitted = w.emitted('update:modelValue');
    expect(emitted).toBeTruthy();
    expect(emitted![0][0]).toBe('b');
  });

  it('clicking active button deselects (toggle)', async () => {
    const w = mount(ButtonToggleGroupInput, { props: { buttons, modelValue: 'a' } });
    await w.findAll('.btn-toggle')[0].trigger('click');
    expect(w.emitted('update:modelValue')![0][0]).toBeNull();
  });
});

describe('ButtonToggleGroupInput — multi-select', () => {
  it('adds value to array on click', async () => {
    const w = mount(ButtonToggleGroupInput, { props: { buttons, modelValue: ['a'], multiple: true } });
    await w.findAll('.btn-toggle')[1].trigger('click');
    const emitted = w.emitted('update:modelValue')!;
    expect(emitted[0][0]).toEqual(['a', 'b']);
  });

  it('removes value from array on second click', async () => {
    const w = mount(ButtonToggleGroupInput, { props: { buttons, modelValue: ['a', 'b'], multiple: true } });
    await w.findAll('.btn-toggle')[0].trigger('click');
    expect(w.emitted('update:modelValue')![0][0]).toEqual(['b']);
  });

  it('starts with empty array when modelValue null', async () => {
    const w = mount(ButtonToggleGroupInput, { props: { buttons, modelValue: null, multiple: true } });
    await w.findAll('.btn-toggle')[2].trigger('click');
    expect(w.emitted('update:modelValue')![0][0]).toEqual(['c']);
  });
});

describe('ButtonToggleGroupInput — disabled', () => {
  it('disables all buttons when disabled=true', () => {
    const w = mount(ButtonToggleGroupInput, { props: { buttons, disabled: true, modelValue: null } });
    w.findAll('.btn-toggle').forEach(btn => {
      expect((btn.element as HTMLButtonElement).disabled).toBe(true);
    });
  });

  it('does not emit on click when disabled', async () => {
    const w = mount(ButtonToggleGroupInput, { props: { buttons, disabled: true, modelValue: null } });
    await w.findAll('.btn-toggle')[0].trigger('click');
    expect(w.emitted('update:modelValue')).toBeUndefined();
  });

  it('disables individual button via btn.disabled', () => {
    const btnsWithDisabled = [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B', disabled: true }
    ];
    const w = mount(ButtonToggleGroupInput, { props: { buttons: btnsWithDisabled, modelValue: null } });
    expect((w.findAll('.btn-toggle')[1].element as HTMLButtonElement).disabled).toBe(true);
    expect((w.findAll('.btn-toggle')[0].element as HTMLButtonElement).disabled).toBe(false);
  });
});

describe('ButtonToggleGroupInput — emits', () => {
  it('emits all 3 events on toggle', async () => {
    const w = mount(ButtonToggleGroupInput, { props: { buttons, modelValue: null } });
    await w.findAll('.btn-toggle')[0].trigger('click');
    expect(w.emitted('update:modelValue')).toBeTruthy();
    expect(w.emitted('change')).toBeTruthy();
    expect(w.emitted('input')).toBeTruthy();
  });
});

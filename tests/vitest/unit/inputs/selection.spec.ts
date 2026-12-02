import { describe, it, expect } from 'vitest';
import { mountInput } from '../../helpers/mountInput';
import { waitFor } from '../../helpers/waitFor';
import SelectInput from '../../../../src/components/inputs/select/index.vue';
import ComboboxInput from '../../../../src/components/inputs/select-search/index.vue';
import TagsInput from '../../../../src/components/inputs/tags/index.vue';
import CheckboxGroupInput from '../../../../src/components/inputs/checkbox-group/index.vue';

const opts = [
  { value: 'x', text: 'X' },
  { value: 'y', text: 'Y' },
  { value: 'z', text: 'Z' }
];

// ─── SelectInput — default (no features) → native adapter select ──────────────

describe('SelectInput — default (no feature props)', () => {
  it('renders a native <select> element', () => {
    const wrapper = mountInput(SelectInput, { modelValue: null, items: opts });
    expect(wrapper.find('select').exists()).toBe(true);
  });

  it('renders one <option> per item', () => {
    const wrapper = mountInput(SelectInput, { modelValue: null, items: opts });
    expect(wrapper.findAll('option')).toHaveLength(3);
  });

  it('emits update:modelValue on change', async () => {
    const wrapper = mountInput(SelectInput, { modelValue: null, items: opts });
    const select = wrapper.find('select');
    await select.setValue('y');
    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted).toBeTruthy();
    expect(emitted![0][0]).toBe('y');
  });
});

// ─── SelectInput — auto-upgrade to ComboboxInput when features requested ─────

describe('SelectInput — auto-upgrade (searchable)', () => {
  it('renders combobox when searchable=true', async () => {
    const wrapper = mountInput(SelectInput, { modelValue: null, items: opts, searchable: true });
    await waitFor(() => wrapper.find('[role="combobox"]').exists());
    expect(wrapper.find('[role="combobox"]').exists()).toBe(true);
  });

  it('shows options when control clicked', async () => {
    const wrapper = mountInput(SelectInput, { modelValue: null, items: opts, searchable: true });
    await waitFor(() => wrapper.find('.ss-control').exists());
    await wrapper.find('.ss-control').trigger('mousedown');
    expect(wrapper.findAll('li.ss-option')).toHaveLength(3);
  });

  it('emits update:modelValue when option selected', async () => {
    const wrapper = mountInput(SelectInput, { modelValue: null, items: opts, searchable: true });
    await wrapper.find('.ss-control').trigger('mousedown');
    await wrapper.findAll('li.ss-option')[1].trigger('mousedown');
    expect(wrapper.emitted('update:modelValue')![0][0]).toBe('y');
  });

  it('shows selected label when value set', () => {
    const wrapper = mountInput(SelectInput, { modelValue: 'y', items: opts, searchable: true });
    expect(wrapper.find('.ss-single-value').text()).toBe('Y');
  });
});

describe('SelectInput — auto-upgrade (clearable)', () => {
  it('renders combobox when clearable=true', () => {
    const wrapper = mountInput(SelectInput, { modelValue: 'x', items: opts, clearable: true });
    expect(wrapper.find('[role="combobox"]').exists()).toBe(true);
  });

  it('clear button emits null', async () => {
    const wrapper = mountInput(SelectInput, { modelValue: 'x', items: opts, clearable: true });
    await wrapper.find('button.ss-clear').trigger('mousedown');
    expect(wrapper.emitted('update:modelValue')![0][0]).toBeNull();
  });
});

describe('SelectInput — auto-upgrade (multiple)', () => {
  it('renders combobox when multiple=true', () => {
    const wrapper = mountInput(SelectInput, { modelValue: [], items: opts, multiple: true });
    expect(wrapper.find('[role="combobox"]').exists()).toBe(true);
  });

  it('selecting emits array', async () => {
    const wrapper = mountInput(SelectInput, { modelValue: [], items: opts, multiple: true });
    await wrapper.find('.ss-control').trigger('mousedown');
    await wrapper.findAll('li.ss-option')[0].trigger('mousedown');
    expect(wrapper.emitted('update:modelValue')![0][0]).toEqual(['x']);
  });

  it('renders chips for selected values', () => {
    const wrapper = mountInput(SelectInput, { modelValue: ['x', 'z'], items: opts, multiple: true });
    expect(wrapper.findAll('.ss-chip')).toHaveLength(2);
  });

  it('disables filter input when disabled=true', () => {
    const wrapper = mountInput(SelectInput, {
      modelValue: null,
      items: opts,
      multiple: true,
      searchable: true,
      disabled: true
    });
    expect((wrapper.find('input.ss-filter').element as HTMLInputElement).disabled).toBe(true);
  });
});

// ─── ComboboxInput (type: 'combobox') ─────────────────────────────────────────

describe('ComboboxInput — rendering', () => {
  it('renders trigger .ss-control with role=combobox', () => {
    const wrapper = mountInput(ComboboxInput, { modelValue: null, items: opts });
    expect(wrapper.find('.ss-control').attributes('role')).toBe('combobox');
  });

  it('shows options when control clicked', async () => {
    const wrapper = mountInput(ComboboxInput, { modelValue: null, items: opts });
    await wrapper.find('.ss-control').trigger('mousedown');
    expect(wrapper.findAll('li.ss-option')).toHaveLength(3);
  });

  it('emits update:modelValue when option selected', async () => {
    const wrapper = mountInput(ComboboxInput, { modelValue: null, items: opts });
    await wrapper.find('.ss-control').trigger('mousedown');
    await wrapper.findAll('li.ss-option')[1].trigger('mousedown');
    expect(wrapper.emitted('update:modelValue')![0][0]).toBe('y');
  });

  it('searchable=false hides filter input', () => {
    const wrapper = mountInput(ComboboxInput, { modelValue: null, items: opts, searchable: false });
    expect(wrapper.find('input.ss-filter').exists()).toBe(false);
  });

  it('clearable=true shows clear button when value set', () => {
    const wrapper = mountInput(ComboboxInput, { modelValue: 'x', items: opts, clearable: true });
    expect(wrapper.find('button.ss-clear').exists()).toBe(true);
  });

  it('multiple=true: selecting emits array', async () => {
    const wrapper = mountInput(ComboboxInput, { modelValue: [], items: opts, multiple: true });
    await wrapper.find('.ss-control').trigger('mousedown');
    await wrapper.findAll('li.ss-option')[0].trigger('mousedown');
    expect(wrapper.emitted('update:modelValue')![0][0]).toEqual(['x']);
  });

  it('multiple=true: renders chips', () => {
    const wrapper = mountInput(ComboboxInput, { modelValue: ['x', 'z'], items: opts, multiple: true });
    expect(wrapper.findAll('.ss-chip')).toHaveLength(2);
  });
});

// ─── TagsInput ─────────────────────────────────────────────────────────────────

describe('TagsInput', () => {
  it('renders a text input in native mode', () => {
    const wrapper = mountInput(TagsInput, { modelValue: [] });
    expect(wrapper.find('input[type="text"]').exists()).toBe(true);
  });

  it('displays tags as comma-separated string in the input', () => {
    const wrapper = mountInput(TagsInput, { modelValue: ['vue', 'react'] });
    const input = wrapper.find('input[type="text"]').element as HTMLInputElement;
    expect(input.value).toContain('vue');
    expect(input.value).toContain('react');
  });

  it('emits update:modelValue as array when user types comma-separated tags', async () => {
    const wrapper = mountInput(TagsInput, { modelValue: [] });
    await wrapper.find('input[type="text"]').setValue('foo, bar, baz');
    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted).toBeTruthy();
    const tags = emitted![0][0] as string[];
    expect(tags).toContain('foo');
    expect(tags).toContain('bar');
    expect(tags).toContain('baz');
  });

  it('renders tag preview badges for each tag', () => {
    const wrapper = mountInput(TagsInput, { modelValue: ['one', 'two', 'three'] });
    const badges = wrapper.findAll('.tag-badge');
    expect(badges).toHaveLength(3);
  });

  it('shows no badges when modelValue is empty', () => {
    const wrapper = mountInput(TagsInput, { modelValue: [] });
    expect(wrapper.findAll('.tag-badge')).toHaveLength(0);
  });

  it('handles string modelValue (legacy format)', () => {
    const wrapper = mountInput(TagsInput, { modelValue: 'a, b, c' });
    const input = wrapper.find('input[type="text"]').element as HTMLInputElement;
    expect(input.value).toContain('a');
  });
});

// ─── CheckboxGroupInput ────────────────────────────────────────────────────────

describe('CheckboxGroupInput', () => {
  it('renders one checkbox per option', () => {
    const wrapper = mountInput(CheckboxGroupInput, { modelValue: [], items: opts });
    const checkboxes = wrapper.findAll('input[type="checkbox"]');
    expect(checkboxes).toHaveLength(3);
  });

  it('checks checkboxes matching modelValue', () => {
    const wrapper = mountInput(CheckboxGroupInput, { modelValue: ['x', 'z'], items: opts });
    const checkboxes = wrapper.findAll('input[type="checkbox"]');
    expect(checkboxes[0].element.checked).toBe(true);
    expect(checkboxes[1].element.checked).toBe(false);
    expect(checkboxes[2].element.checked).toBe(true);
  });

  it('emits update:modelValue when checkbox checked', async () => {
    const wrapper = mountInput(CheckboxGroupInput, { modelValue: [], items: opts });
    await wrapper.findAll('input[type="checkbox"]')[0].setChecked(true);
    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted).toBeTruthy();
    expect(emitted![0][0]).toContain('x');
  });

  it('emits update:modelValue removing value when unchecked', async () => {
    const wrapper = mountInput(CheckboxGroupInput, { modelValue: ['x', 'y'], items: opts });
    await wrapper.findAll('input[type="checkbox"]')[0].setChecked(false);
    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted).toBeTruthy();
    expect(emitted![0][0]).not.toContain('x');
  });

  it('renders Select All checkbox when checkAll=true', () => {
    const wrapper = mountInput(CheckboxGroupInput, { modelValue: [], items: opts, checkAll: true });
    const checkboxes = wrapper.findAll('input[type="checkbox"]');
    expect(checkboxes.length).toBeGreaterThan(3);
  });

  it('handles string modelValue gracefully (empty → no checks)', () => {
    const wrapper = mountInput(CheckboxGroupInput, { modelValue: '', items: opts });
    const checkboxes = wrapper.findAll('input[type="checkbox"]');
    checkboxes.forEach(cb => expect(cb.element.checked).toBe(false));
  });

  it('does not duplicate values when checking a single option (regression)', async () => {
    const wrapper = mountInput(CheckboxGroupInput, { modelValue: [], items: opts });
    await wrapper.findAll('input[type="checkbox"]')[0].setChecked(true);
    const emitted = wrapper.emitted('update:modelValue')!;
    const finalVal = emitted[emitted.length - 1][0] as any[];
    const unique = [...new Set(finalVal)];
    expect(finalVal.length).toBe(unique.length);
    expect(finalVal).toEqual(['x']);
  });
});

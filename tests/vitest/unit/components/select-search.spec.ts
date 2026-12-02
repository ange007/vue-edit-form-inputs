import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ComboboxInput from '../../../../src/components/inputs/select-search/index.vue';
const SelectSearchInput = ComboboxInput; // backward-compat alias for tests

const OPTIONS = [
  { value: 'a', text: 'Apple' },
  { value: 'b', text: 'Banana' },
  { value: 'c', text: 'Cherry' }
];

function mountSingle(modelValue: any = null) {
  return mount(SelectSearchInput, { props: { modelValue, items: OPTIONS } });
}

function mountMulti(modelValue: any[] = []) {
  return mount(SelectSearchInput, { props: { modelValue, items: OPTIONS, multi: true } });
}

describe('SelectSearchInput — rendering', () => {
  it('renders trigger .ss-control with role=combobox', () => {
    const wrapper = mountSingle();
    expect(wrapper.find('.ss-control').attributes('role')).toBe('combobox');
  });

  it('renders filter input', () => {
    const wrapper = mountSingle();
    expect(wrapper.find('input.ss-filter').exists()).toBe(true);
  });

  it('listbox not visible by default', () => {
    const wrapper = mountSingle();
    expect(wrapper.find('ul.ss-list').isVisible()).toBe(false);
  });

  it('aria-expanded is false by default', () => {
    const wrapper = mountSingle();
    expect(wrapper.find('.ss-control').attributes('aria-expanded')).toBe('false');
  });
});

describe('SelectSearchInput — single mode', () => {
  it('opens dropdown on control click', async () => {
    const wrapper = mountSingle();
    await wrapper.find('.ss-control').trigger('mousedown');
    expect(wrapper.find('ul.ss-list').isVisible()).toBe(true);
    expect(wrapper.find('.ss-control').attributes('aria-expanded')).toBe('true');
  });

  it('shows all options when open', async () => {
    const wrapper = mountSingle();
    await wrapper.find('.ss-control').trigger('mousedown');
    expect(wrapper.findAll('li.ss-option').length).toBe(3);
  });

  it('emits update:modelValue when option clicked', async () => {
    const wrapper = mountSingle();
    await wrapper.find('.ss-control').trigger('mousedown');
    await wrapper.findAll('li.ss-option')[1].trigger('mousedown');
    expect(wrapper.emitted('update:modelValue')![0][0]).toBe('b');
  });

  it('emits change and input along with update:modelValue', async () => {
    const wrapper = mountSingle();
    await wrapper.find('.ss-control').trigger('mousedown');
    await wrapper.findAll('li.ss-option')[0].trigger('mousedown');
    expect(wrapper.emitted('change')![0][0]).toBe('a');
    expect(wrapper.emitted('input')![0][0]).toBe('a');
  });

  it('closes after selection in single mode', async () => {
    const wrapper = mountSingle();
    await wrapper.find('.ss-control').trigger('mousedown');
    await wrapper.findAll('li.ss-option')[0].trigger('mousedown');
    expect(wrapper.find('ul.ss-list').isVisible()).toBe(false);
  });

  it('shows selected label when value is set', () => {
    const wrapper = mount(SelectSearchInput, { props: { modelValue: 'b', items: OPTIONS } });
    expect(wrapper.find('.ss-single-value').text()).toBe('Banana');
  });
});

describe('SelectSearchInput — filtering', () => {
  it('filters options by query', async () => {
    const wrapper = mountSingle();
    await wrapper.find('.ss-control').trigger('mousedown');
    await wrapper.find('input.ss-filter').setValue('an');
    const visible = wrapper.findAll('li.ss-option');
    // 'an' matches only Banana (apple=no, banana=yes, cherry=no)
    expect(visible.length).toBe(1);
    expect(visible[0].text()).toBe('Banana');
  });

  it('shows no-results message when query matches nothing', async () => {
    const wrapper = mountSingle();
    await wrapper.find('.ss-control').trigger('mousedown');
    await wrapper.find('input.ss-filter').setValue('xyz');
    expect(wrapper.find('li.ss-no-results').exists()).toBe(true);
    expect(wrapper.findAll('li.ss-option').length).toBe(0);
  });
});

describe('SelectSearchInput — multi mode', () => {
  it('selecting adds value to array', async () => {
    const wrapper = mountMulti([]);
    await wrapper.find('.ss-control').trigger('mousedown');
    await wrapper.findAll('li.ss-option')[0].trigger('mousedown');
    expect(wrapper.emitted('update:modelValue')![0][0]).toEqual(['a']);
  });

  it('selecting again removes value (toggle)', async () => {
    const wrapper = mountMulti(['a']);
    await wrapper.find('.ss-control').trigger('mousedown');
    const opts = wrapper.findAll('li.ss-option');
    await opts[0].trigger('mousedown'); // deselect 'a'
    expect(wrapper.emitted('update:modelValue')![0][0]).toEqual([]);
  });

  it('renders chips for selected values', () => {
    const wrapper = mountMulti(['a', 'c']);
    const chips = wrapper.findAll('.ss-chip');
    expect(chips.length).toBe(2);
    expect(chips[0].text()).toContain('Apple');
    expect(chips[1].text()).toContain('Cherry');
  });

  it('chip remove button emits filtered array', async () => {
    const wrapper = mountMulti(['a', 'b']);
    const removeBtn = wrapper.find('.ss-chip-remove');
    await removeBtn.trigger('mousedown');
    expect(wrapper.emitted('update:modelValue')![0][0]).toEqual(['b']);
  });

  it('Backspace on empty query removes last chip', async () => {
    const wrapper = mountMulti(['a', 'b']);
    await wrapper.find('.ss-control').trigger('mousedown');
    await wrapper.find('input.ss-filter').trigger('keydown', { key: 'Backspace' });
    expect(wrapper.emitted('update:modelValue')![0][0]).toEqual(['a']);
  });
});

describe('SelectSearchInput — keyboard navigation', () => {
  it('ArrowDown highlights first option', async () => {
    const wrapper = mountSingle();
    await wrapper.find('.ss-control').trigger('mousedown');
    await wrapper.trigger('keydown', { key: 'ArrowDown' });
    const opts = wrapper.findAll('li.ss-option');
    expect(opts[0].classes()).toContain('ss-option--highlighted');
  });

  it('Enter selects highlighted option', async () => {
    const wrapper = mountSingle();
    await wrapper.find('.ss-control').trigger('mousedown');
    await wrapper.trigger('keydown', { key: 'ArrowDown' });
    await wrapper.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('update:modelValue')![0][0]).toBe('a');
  });

  it('Escape closes dropdown', async () => {
    const wrapper = mountSingle();
    await wrapper.find('.ss-control').trigger('mousedown');
    expect(wrapper.find('.ss-control').attributes('aria-expanded')).toBe('true');
    // trigger on filter input — bubbles up to wrapper @keydown handler
    await wrapper.find('input.ss-filter').trigger('keydown', { key: 'Escape' });
    expect(wrapper.find('.ss-control').attributes('aria-expanded')).toBe('false');
  });
});

describe('SelectSearchInput — clearable', () => {
  it('shows clear button when clearable=true and value set', () => {
    const wrapper = mount(SelectSearchInput, { props: { modelValue: 'a', items: OPTIONS, clearable: true } });
    expect(wrapper.find('button.ss-clear').exists()).toBe(true);
  });

  it('hides clear button when clearable=false (default)', () => {
    const wrapper = mount(SelectSearchInput, { props: { modelValue: 'a', items: OPTIONS } });
    expect(wrapper.find('button.ss-clear').exists()).toBe(false);
  });

  it('clear button emits null', async () => {
    const wrapper = mount(SelectSearchInput, { props: { modelValue: 'a', items: OPTIONS, clearable: true } });
    await wrapper.find('button.ss-clear').trigger('mousedown');
    expect(wrapper.emitted('update:modelValue')![0][0]).toBeNull();
  });
});

describe('SelectSearchInput — noOptionsText', () => {
  it('shows custom no-results text', async () => {
    const wrapper = mount(SelectSearchInput, {
      props: { modelValue: null, items: OPTIONS, noOptionsText: 'Нічого не знайдено' }
    });
    await wrapper.find('.ss-control').trigger('mousedown');
    await wrapper.find('input.ss-filter').setValue('zzz');
    expect(wrapper.find('.ss-no-results').text()).toBe('Нічого не знайдено');
  });
});

describe('SelectSearchInput — searchable=false', () => {
  it('hides filter input', () => {
    const wrapper = mount(SelectSearchInput, { props: { modelValue: null, items: OPTIONS, searchable: false } });
    expect(wrapper.find('input.ss-filter').exists()).toBe(false);
  });

  it('shows all options when open', async () => {
    const wrapper = mount(SelectSearchInput, { props: { modelValue: null, items: OPTIONS, searchable: false } });
    await wrapper.find('.ss-control').trigger('mousedown');
    expect(wrapper.findAll('li.ss-option').length).toBe(3);
  });

  it('selects option and emits value', async () => {
    const wrapper = mount(SelectSearchInput, { props: { modelValue: null, items: OPTIONS, searchable: false } });
    await wrapper.find('.ss-control').trigger('mousedown');
    await wrapper.findAll('li.ss-option')[2].trigger('mousedown');
    expect(wrapper.emitted('update:modelValue')![0][0]).toBe('c');
  });
});

describe('SelectSearchInput — multiple alias', () => {
  it('multiple=true behaves same as multi=true', async () => {
    const wrapper = mount(SelectSearchInput, { props: { modelValue: [], items: OPTIONS, multiple: true } });
    await wrapper.find('.ss-control').trigger('mousedown');
    await wrapper.findAll('li.ss-option')[0].trigger('mousedown');
    expect(wrapper.emitted('update:modelValue')![0][0]).toEqual(['a']);
  });
});

describe('SelectSearchInput — currentLanguage', () => {
  const mlOptions = [
    { value: 'ua', text: { en: 'Ukraine', uk: 'Україна' } },
    { value: 'de', text: { en: 'Germany', uk: 'Німеччина' } }
  ];

  it('shows label in currentLanguage', async () => {
    const wrapper = mount(SelectSearchInput, { props: { modelValue: null, items: mlOptions, currentLanguage: 'uk' } });
    await wrapper.find('.ss-control').trigger('mousedown');
    const opts = wrapper.findAll('li.ss-option');
    expect(opts[0].text()).toBe('Україна');
    expect(opts[1].text()).toBe('Німеччина');
  });

  it('falls back to en when currentLanguage key missing', async () => {
    const wrapper = mount(SelectSearchInput, { props: { modelValue: null, items: mlOptions, currentLanguage: 'fr' } });
    await wrapper.find('.ss-control').trigger('mousedown');
    expect(wrapper.findAll('li.ss-option')[0].text()).toBe('Ukraine');
  });
});

describe('SelectSearchInput — errorMessage', () => {
  it('adds is-invalid class when errorMessage set', () => {
    const wrapper = mount(SelectSearchInput, { props: { modelValue: null, items: OPTIONS, errorMessage: 'Required' } });
    expect(wrapper.find('.ss-control').classes()).toContain('is-invalid');
  });

  it('shows error text below control', () => {
    const wrapper = mount(SelectSearchInput, {
      props: { modelValue: null, items: OPTIONS, errorMessage: 'Required field' }
    });
    expect(wrapper.find('.efi-feedback').text()).toBe('Required field');
  });

  it('no is-invalid when no errorMessage', () => {
    const wrapper = mount(SelectSearchInput, { props: { modelValue: null, items: OPTIONS } });
    expect(wrapper.find('.ss-control').classes()).not.toContain('is-invalid');
  });
});

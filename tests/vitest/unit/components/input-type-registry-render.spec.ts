/**
 * Every type of the input registry renders a field component, not the "Unknown type" placeholder
 * (datetime and month used to fall through), and a hidden input renders no visible label.
 */
import { describe, it, expect } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';
import { BASIC_INPUT_TYPES } from '../../../../src/core/inputs/typeLists';

// The registry's leaf types, plus the HTML date families the schema type list names.
const TYPES = Array.from(new Set<string>([...BASIC_INPUT_TYPES, 'datetime', 'datetime-local', 'month', 'week']));

async function render(type: string, extra: Record<string, any> = {}) {
  const wrapper = mount(EditFormInputs, {
    props: {
      modelValue: {},
      schema: [{ type, key: 'f', label: 'Field label', items: [{ value: 'a', text: 'A' }], ...extra }] as any
    }
  });
  await flushPromises();

  return wrapper;
}

describe('input registry rendering', () => {
  it.each(TYPES)('type %s renders a component, not the unknown-type placeholder', async type => {
    const wrapper = await render(type);

    expect(wrapper.html()).not.toContain('Unknown type');
    // Something of the field itself is rendered besides the wrapper's label.
    expect(wrapper.find('.form-input-wrapper, input, select, textarea, button, [role]').exists()).toBe(true);
    wrapper.unmount();
  });

  it('datetime renders a native datetime-local control, month a month control', async () => {
    const dt = await render('datetime');
    expect(dt.find('input').attributes('type')).toBe('datetime-local');
    dt.unmount();

    const month = await render('month');
    expect(month.find('input').attributes('type')).toBe('month');
    month.unmount();
  });

  it('date-time renders datetime-local, not the schema type as the html type', async () => {
    const wrapper = await render('date-time');

    expect(wrapper.find('input').attributes('type')).toBe('datetime-local');
    wrapper.unmount();
  });

  it('a hidden input renders no label', async () => {
    const wrapper = await render('hidden');

    expect(wrapper.find('input[type="hidden"]').exists()).toBe(true);
    expect(wrapper.find('label').exists()).toBe(false);
    wrapper.unmount();
  });

  it('a text input still renders its label', async () => {
    const wrapper = await render('text');

    expect(wrapper.find('label').text()).toContain('Field label');
    wrapper.unmount();
  });
});

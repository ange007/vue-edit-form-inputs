/**
 * efi-a11y-combobox-label-and-focus stage 1: the combobox trigger must carry the
 * same id the form's <label for=...> points at, plus aria-labelledby when a
 * label id is known. Live evidence (a host app form): for="input_worker_id_0"
 * resolved to NO element because .ss-control rendered no id.
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { waitFor } from '../../helpers/waitFor';
import ComboboxInput from '../../../../src/components/inputs/select-search/index.vue';
import SelectInput from '../../../../src/components/inputs/select/index.vue';

const options = [
  { value: 'w1', text: 'Worker A' },
  { value: 'w2', text: 'Worker B' }
];

describe('ComboboxInput — trigger id/label props', () => {
  it('trigger (.ss-control) carries the passed field id so the label for= resolves', () => {
    const w = mount(ComboboxInput, {
      props: { id: 'input_worker_id_0', items: options, modelValue: null }
    });
    expect(w.find('.ss-control').attributes('id')).toBe('input_worker_id_0');
  });

  it('trigger carries aria-labelledby pointing at the label id when known', () => {
    const w = mount(ComboboxInput, {
      props: {
        id: 'input_worker_id_0',
        labelId: 'label_worker_id_0',
        items: options,
        modelValue: null
      }
    });
    expect(w.find('.ss-control').attributes('aria-labelledby')).toBe('label_worker_id_0');
  });

  it('ariaLabelledby wins over labelId when both are supplied', () => {
    const w = mount(ComboboxInput, {
      props: {
        id: 'x',
        labelId: 'label-x',
        ariaLabelledby: 'label-override',
        items: options,
        modelValue: null
      }
    });
    expect(w.find('.ss-control').attributes('aria-labelledby')).toBe('label-override');
  });

  it('keeps the id but adds no empty aria-labelledby when no label id is known', () => {
    const w = mount(ComboboxInput, {
      props: { id: 'input_worker_id_0', items: options, modelValue: null }
    });
    expect(w.find('.ss-control').attributes('id')).toBe('input_worker_id_0');
    expect(w.find('.ss-control').attributes('aria-labelledby')).toBeUndefined();
  });
});

describe('SelectInput — combobox wiring', () => {
  it('clearable non-searchable select: trigger carries the field id and aria-labelledby to the label', async () => {
    const w = mount(SelectInput, {
      props: {
        id: 'input_worker_id_0',
        labelId: 'label_worker_id_0',
        items: options,
        modelValue: null,
        clearable: true
      }
    });
    await waitFor(() => w.find('.ss-control').exists());
    const trigger = w.find('.ss-control');
    expect(trigger.exists()).toBe(true);
    expect(trigger.attributes('id')).toBe('input_worker_id_0');
    expect(trigger.attributes('aria-labelledby')).toBe('label_worker_id_0');
  });

  it('searchable select: trigger still carries the field id', () => {
    const w = mount(SelectInput, {
      props: {
        id: 'input_work_object_id_1',
        items: options,
        modelValue: null,
        searchable: true
      }
    });
    expect(w.find('.ss-control').attributes('id')).toBe('input_work_object_id_1');
  });

  it('select without a known label id: trigger carries the id, no aria-labelledby', () => {
    const w = mount(SelectInput, {
      props: {
        id: 'input_plain_id_2',
        items: options,
        modelValue: null,
        clearable: true
      }
    });
    expect(w.find('.ss-control').attributes('id')).toBe('input_plain_id_2');
    expect(w.find('.ss-control').attributes('aria-labelledby')).toBeUndefined();
  });
});

/**
 * Review finding: the plain-select path (no clearable/searchable/multiple) renders
 * NativeSelectInput / a framework adapter, none of which declares labelId/ariaLabelledby
 * nor sets inheritAttrs:false. Binding the ids unconditionally therefore let Vue's attr
 * fallthrough render empty `label-id=""` / `aria-labelledby=""` on the real <select>.
 */
describe('SelectInput — plain path renders no empty label attributes', () => {
  it('plain native select root carries no label-id and no aria-labelledby', () => {
    const w = mount(SelectInput, {
      props: {
        id: 'input_plain_native_3',
        items: options,
        modelValue: null
      }
    });
    const select = w.find('select');
    expect(select.exists()).toBe(true);
    expect(select.attributes('label-id')).toBeUndefined();
    expect(select.attributes('aria-labelledby')).toBeUndefined();
  });

  it('plain select with a label id set still renders no attribute on the native select', () => {
    const w = mount(SelectInput, {
      props: {
        id: 'input_plain_native_4',
        labelId: 'label_plain_native_4',
        ariaLabelledby: 'label_plain_native_4',
        items: options,
        modelValue: null
      }
    });
    const select = w.find('select');
    expect(select.attributes('label-id')).toBeUndefined();
    expect(select.attributes('aria-labelledby')).toBeUndefined();
  });
});

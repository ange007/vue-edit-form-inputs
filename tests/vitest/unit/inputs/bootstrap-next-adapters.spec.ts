/**
 * The bootstrap-vue-next adapters (BootstrapVue 3) — the ones the application
 * on Vue 3 renders the fields with.
 *
 * They came with three defects, and all three were visible in the
 * application:
 *
 *  - the option lists were passed unnormalized, and bootstrap-vue-next takes
 *    the option label from `text` (its `text-field` by default) — the server
 *    sends `label` (select shape from InputsBuilder) — so the select, the
 *    radio group and the checkbox group showed the option VALUES instead of
 *    their names;
 *  - the colored group badge (`html`, which PHP assembles for a worker group)
 *    was lost, and bootstrap-vue-next fell back to the value: the group filter
 *    showed "2", "3", "4" instead of the group name;
 *  - `type` from the schema leaked into the markup, and for the switch it
 *    overrode `<input type="checkbox">` with `type="switch"` — an invalid HTML
 *    type, so the browser rendered a TEXT field, and the field showed its own
 *    value ("true") instead of a switch.
 */
import { describe, it, expect } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { BFormSelect, BFormRadioGroup, BFormCheckboxGroup, BFormCheckbox } from 'bootstrap-vue-next';

import EditFormInputs from '../../../../src/components/EditFormInputs.vue';
import SelectInput from '../../../../src/components/inputs/select/index.vue';
import RadioInput from '../../../../src/components/inputs/radio/index.vue';
import CheckboxGroupInput from '../../../../src/components/inputs/checkbox-group/index.vue';
import SwitchInput from '../../../../src/components/inputs/switch/index.vue';
import { normalizeOptions } from '../../../../src/utils/options';
// The host's one line: the bootstrap-vue-next field components are an opt-in entry.
import '../../../../src/entries/adapters/bootstrap-vue3';

const bvnComponents = { BFormSelect, BFormRadioGroup, BFormCheckboxGroup, BFormCheckbox };

/**
 * The adapters are async components (dynamic import), so they need a macrotask
 * to resolve: `flushPromises()` alone is not enough.
 */
const settle = async () => {
  await flushPromises();
  await new Promise(resolve => setTimeout(resolve, 400));
  await flushPromises();
};

// ─── Normalizer ─────────────────────────────────────────────────────────────

describe('normalizeOptions', () => {
  it('extracts the text from the label', () => {
    const [option] = normalizeOptions([{ value: 2, label: 'Cleaning' }]);
    expect(option.value).toBe(2);
    expect(option.text).toBe('Cleaning');
  });

  it('keeps the explicit text', () => {
    const [option] = normalizeOptions([{ value: 2, text: 'Cleaning', label: 'Other' }]);
    expect(option.text).toBe('Cleaning');
  });

  it('falls back to the value when there is no label', () => {
    const [option] = normalizeOptions([{ value: 2 }]);
    expect(option.text).toBe('2');
  });

  it('keeps html (colored badge) and the other keys', () => {
    const [option] = normalizeOptions([{ value: 2, html: '<span class="badge">Cleaning</span>' }]);
    expect(option.html).toBe('<span class="badge">Cleaning</span>');
  });

  it('keeps a bare value', () => {
    const [option] = normalizeOptions(['Cleaning']);
    expect(option.value).toBe('Cleaning');
    expect(option.text).toBe('Cleaning');
  });
});

// ─── Adapters ────────────────────────────────────────────────────────────────

describe('bootstrap-vue-next adapters', () => {
  it('the select shows the option labels, not their values', async () => {
    const wrapper = mount(SelectInput, {
      props: {
        adapter: 'bootstrap3',
        modelValue: null,
        items: [
          { value: 2, label: 'Cleaning' },
          { value: 3, label: 'Outsource' }
        ]
      },
      global: { components: bvnComponents }
    });
    await settle();

    const texts = wrapper.findAll('option').map(option => option.text());
    expect(texts).toContain('Cleaning');
    expect(texts).toContain('Outsource');
    expect(texts).not.toContain('2');
  });

  it('the radio group shows the option labels', async () => {
    const wrapper = mount(RadioInput, {
      props: {
        adapter: 'bootstrap3',
        modelValue: null,
        items: [{ value: 2, label: 'Cleaning' }]
      },
      global: { components: bvnComponents }
    });
    await settle();

    expect(wrapper.find('.form-check-label').text()).toBe('Cleaning');
  });

  it('the checkbox group renders the option badge (html)', async () => {
    const wrapper = mount(CheckboxGroupInput, {
      props: {
        adapter: 'bootstrap3',
        modelValue: [],
        items: [{ value: 2, html: '<span class="badge efi-test-badge">Cleaning</span>' }]
      },
      global: { components: bvnComponents }
    });
    await settle();

    const badge = wrapper.find('.efi-test-badge');
    expect(badge.exists()).toBe(true);
    expect(badge.text()).toBe('Cleaning');
  });

  it('the checkbox group toggles and emits the value', async () => {
    const wrapper = mount(CheckboxGroupInput, {
      props: {
        adapter: 'bootstrap3',
        modelValue: [],
        items: [{ value: 2, label: 'Cleaning' }]
      },
      global: { components: bvnComponents }
    });
    await settle();

    await wrapper.find('input[type="checkbox"]').setValue(true);

    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted).toBeTruthy();
    expect(emitted![0][0]).toEqual([2]);
  });

  it('the switch is a checkbox, not a text field', async () => {
    const wrapper = mount(SwitchInput, {
      props: { adapter: 'native', modelValue: false }
    });

    const input = wrapper.find('input');
    expect(input.attributes('type')).toBe('checkbox');
  });
});

// ─── The form as a whole ─────────────────────────────────────────────────────

describe('EditFormInputs — type from the schema does not reach the markup', () => {
  it('the switch field is rendered as a checkbox', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: {},
        schema: [{ key: 'is_photo_need', type: 'switch', label: 'Verify Photo' }],
        uiAdapter: 'native'
      }
    });
    await flushPromises();

    const input = wrapper.find('.form-input-wrapper input');
    expect(input.exists()).toBe(true);
    expect(input.attributes('type')).toBe('checkbox');
  });
});

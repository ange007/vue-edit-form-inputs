// @vitest-environment jsdom
import { mount, flushPromises } from '@vue/test-utils';
import { describe, it, expect } from 'vitest';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

const schema: any[] = [
  { type: 'text', key: 'title', label: 'Title' },
  { type: 'select', key: 'kind', label: 'Kind', items: [{ value: 'a', text: 'A' }] },
  { type: 'section', key: 'details', label: 'Details', inputs: [{ type: 'text', key: 'city', label: 'City' }] }
];

describe('EditFormInputs: data-field-key testing hook', () => {
  it('puts the field key on every field wrapper, structures and nested fields included', async () => {
    const wrapper = mount(EditFormInputs as any, { props: { schema, modelValue: {} }, attachTo: document.body });

    await flushPromises();
    await flushPromises();

    const keys = wrapper.findAll('.form-input-wrapper').map((w: any) => w.attributes('data-field-key'));

    expect(keys).toEqual(expect.arrayContaining(['title', 'kind', 'details', 'city']));
    expect(wrapper.find('.form-input-wrapper[data-field-key="title"] input').exists()).toBe(true);
    expect(wrapper.find('[data-field-key="details"] [data-field-key="city"]').exists()).toBe(true);

    wrapper.unmount();
  });

  it('does not leak the old fieldkey / input attributes onto the field', async () => {
    const wrapper = mount(EditFormInputs as any, { props: { schema, modelValue: {} } });

    await flushPromises();
    await flushPromises();

    expect(wrapper.find('[fieldkey]').exists()).toBe(false);
  });
});

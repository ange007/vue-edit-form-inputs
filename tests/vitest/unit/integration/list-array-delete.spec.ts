/**
 * Regression: List item deletion via onInputBase.
 *
 * Bug: onInputBase used formStore.setData() which deep-merges via _.merge().
 * For arrays, _.merge() merges by index — it never removes elements.
 * Result: deleting list item left the original element in the merged data.
 *
 * Fix: onInputBase now iterates keys and uses formStore.updateData(key, value)
 * (direct assignment), so array replacement works.
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

describe('List array deletion regression', () => {
  it('removes the last array element via onInputBase (per-key updateData)', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: { items: [{ _key: 'a' }, { _key: 'b' }, { _key: 'c' }] },
        schema: []
      }
    });

    // Simulate a List structure component emitting an array with one fewer element
    wrapper.vm.onInputBase({ items: [{ _key: 'a' }, { _key: 'b' }] });
    await wrapper.vm.$nextTick();

    const data = wrapper.vm.data;
    expect(data.items).toHaveLength(2);
    expect(data.items[0]._key).toBe('a');
    expect(data.items[1]._key).toBe('b');
  });

  it('removes the first array element via onInputBase', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: { items: [{ _key: 'a' }, { _key: 'b' }, { _key: 'c' }] },
        schema: []
      }
    });

    wrapper.vm.onInputBase({ items: [{ _key: 'b' }, { _key: 'c' }] });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.items).toHaveLength(2);
    expect(wrapper.vm.data.items[0]._key).toBe('b');
    expect(wrapper.vm.data.items[1]._key).toBe('c');
  });

  it('clears array entirely via onInputBase', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: { items: [{ _key: 'a' }, { _key: 'b' }] },
        schema: []
      }
    });

    wrapper.vm.onInputBase({ items: [] });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.items).toHaveLength(0);
  });

  it('preserves sibling fields when only items array is updated', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: {
          name: 'Form Title',
          active: true,
          items: [{ _key: 'a' }, { _key: 'b' }]
        },
        schema: []
      }
    });

    wrapper.vm.onInputBase({ items: [{ _key: 'a' }] });
    await wrapper.vm.$nextTick();

    const data = wrapper.vm.data;
    expect(data.name).toBe('Form Title');
    expect(data.active).toBe(true);
    expect(data.items).toHaveLength(1);
  });

  it('replaces array element by index (not merge)', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: { items: [{ _key: 'a', text: 'old' }, { _key: 'b' }] },
        schema: []
      }
    });

    wrapper.vm.onInputBase({ items: [{ _key: 'a', text: 'new' }, { _key: 'b' }] });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.data.items[0].text).toBe('new');
  });
});

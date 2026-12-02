/**
 * Tests for List `compact` mode option.
 *
 * Compact mode: smaller gaps/padding, no item headers by default,
 * no list info / count, no bottom add button. Inline controls instead.
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import List from '../../../../src/components/structure/List/index.vue';

function makeListInput(key = 'items', opts: Record<string, any> = {}, inputs: any[] = []) {
  return {
    getKey: () => key,
    getLabel: () => 'My List',
    getOption: (name: string, fallback: any = undefined) => {
      const provided: Record<string, any> = { ...opts };
      if (name in provided) return provided[name];
      return fallback;
    },
    getInputs: () => inputs,
    toObject: () => ({ key, inputs }),
    isDisabled: () => false,
    hasErrors: () => false
  };
}

const globalStubs = {
  EditFormInputs: { template: '<div class="eft-stub" />' },
  ListHeader: { template: '<div class="list-header-stub"><slot name="controls" /></div>' },
  ListEmptyState: { template: '<div class="list-empty-stub"><slot name="action" /></div>' },
  ListItem: { template: '<div class="list-item-stub" :data-compact="compact"><slot /></div>', props: ['compact'] }
};

describe('List — compact mode', () => {
  it('isCompact defaults to false', () => {
    const wrapper = mount(List, {
      props: { input: makeListInput(), value: [] },
      global: { stubs: globalStubs }
    });
    expect(wrapper.vm.isCompact).toBe(false);
  });

  it('isCompact reads compact option from input', () => {
    const wrapper = mount(List, {
      props: { input: makeListInput('items', { compact: true }), value: [] },
      global: { stubs: globalStubs }
    });
    expect(wrapper.vm.isCompact).toBe(true);
  });

  it('showItemHeaders defaults to false when compact=true', () => {
    const wrapper = mount(List, {
      props: { input: makeListInput('items', { compact: true }), value: [] },
      global: { stubs: globalStubs }
    });
    expect(wrapper.vm.showItemHeaders).toBe(false);
  });

  it('showItemHeaders defaults to true when compact=false', () => {
    const wrapper = mount(List, {
      props: { input: makeListInput('items', { compact: false }), value: [] },
      global: { stubs: globalStubs }
    });
    expect(wrapper.vm.showItemHeaders).toBe(true);
  });

  it('showItemCount defaults to false in compact mode', () => {
    const wrapper = mount(List, {
      props: { input: makeListInput('items', { compact: true }), value: [] },
      global: { stubs: globalStubs }
    });
    expect(wrapper.vm.showItemCount).toBe(false);
  });

  it('showListInfo defaults to false in compact mode', () => {
    const wrapper = mount(List, {
      props: { input: makeListInput('items', { compact: true }), value: [] },
      global: { stubs: globalStubs }
    });
    expect(wrapper.vm.showListInfo).toBe(false);
  });

  it('explicit showItemHeaders=true overrides compact default', () => {
    const wrapper = mount(List, {
      props: { input: makeListInput('items', { compact: true, showItemHeaders: true }), value: [] },
      global: { stubs: globalStubs }
    });
    expect(wrapper.vm.showItemHeaders).toBe(true);
  });

  it('list-items--compact class applied when compact', async () => {
    const wrapper = mount(List, {
      props: {
        input: makeListInput('items', { compact: true }),
        value: [{ _key: 'k1' }, { _key: 'k2' }]
      },
      global: { stubs: globalStubs }
    });
    await wrapper.vm.$nextTick();
    const itemsContainer = wrapper.find('.list-items');
    expect(itemsContainer.classes()).toContain('list-items--compact');
  });

  it('list-items--compact class NOT applied when not compact', async () => {
    const wrapper = mount(List, {
      props: {
        input: makeListInput('items', {}),
        value: [{ _key: 'k1' }]
      },
      global: { stubs: globalStubs }
    });
    await wrapper.vm.$nextTick();
    const itemsContainer = wrapper.find('.list-items');
    expect(itemsContainer.classes()).not.toContain('list-items--compact');
  });

  it('passes compact prop to ListItem', async () => {
    const wrapper = mount(List, {
      props: {
        input: makeListInput('items', { compact: true }),
        value: [{ _key: 'k1' }]
      },
      global: { stubs: globalStubs }
    });
    await wrapper.vm.$nextTick();
    const item = wrapper.find('.list-item-stub');
    expect(item.attributes('data-compact')).toBe('true');
  });

  it('add-item-bottom is hidden in compact mode', async () => {
    const wrapper = mount(List, {
      props: {
        input: makeListInput('items', { compact: true, allowAdd: true }),
        value: [{ _key: 'k1' }]
      },
      global: { stubs: globalStubs }
    });
    await wrapper.vm.$nextTick();
    expect(wrapper.find('.add-item-bottom').exists()).toBe(false);
  });

  it('add-item-bottom is shown in non-compact mode', async () => {
    const wrapper = mount(List, {
      props: {
        input: makeListInput('items', { compact: false, allowAdd: true }),
        value: [{ _key: 'k1' }]
      },
      global: { stubs: globalStubs }
    });
    await wrapper.vm.$nextTick();
    expect(wrapper.find('.add-item-bottom').exists()).toBe(true);
  });

  it('removeItem still works in compact mode', () => {
    const wrapper = mount(List, {
      props: {
        input: makeListInput('items', { compact: true }),
        value: [{ n: 'a' }, { n: 'b' }, { n: 'c' }]
      },
      global: { stubs: globalStubs }
    });
    wrapper.vm.removeItem(1);
    expect(wrapper.vm.listItems).toHaveLength(2);
    expect(wrapper.vm.listItems[0].n).toBe('a');
    expect(wrapper.vm.listItems[1].n).toBe('c');
  });
});

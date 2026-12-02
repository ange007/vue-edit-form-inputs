import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import CompactList from '../../../../src/components/structure/CompactList/index.vue';

const ITEMS = [
  { id: 1, name: 'Alpha' },
  { id: 2, name: 'Beta' },
  { id: 3, name: 'Gamma' }
];

describe('CompactList — rendering', () => {
  it('renders nothing when modelValue is empty', () => {
    const wrapper = mount(CompactList, { props: { modelValue: [] } });
    expect(wrapper.findAll('.cl-item').length).toBe(0);
    expect(wrapper.text()).toContain('No items');
  });

  it('renders one .cl-item per item', () => {
    const wrapper = mount(CompactList, { props: { modelValue: ITEMS } });
    expect(wrapper.findAll('.cl-item').length).toBe(3);
  });

  it('renders label when provided', () => {
    const wrapper = mount(CompactList, { props: { modelValue: [], label: 'My List' } });
    expect(wrapper.find('.cl-label').text()).toBe('My List');
  });

  it('shows drag handle when canSort=true (default)', () => {
    const wrapper = mount(CompactList, { props: { modelValue: ITEMS } });
    expect(wrapper.find('.cl-drag-handle').exists()).toBe(true);
  });

  it('hides drag handle when canSort=false', () => {
    const wrapper = mount(CompactList, { props: { modelValue: ITEMS, canSort: false } });
    expect(wrapper.find('.cl-drag-handle').exists()).toBe(false);
  });

  it('items have draggable attribute when canSort=true', () => {
    const wrapper = mount(CompactList, { props: { modelValue: ITEMS } });
    const item = wrapper.find('.cl-item');
    expect(item.attributes('draggable')).toBe('true');
  });

  it('items have no draggable attribute when canSort=false', () => {
    const wrapper = mount(CompactList, { props: { modelValue: ITEMS, canSort: false } });
    const item = wrapper.find('.cl-item');
    expect(item.attributes('draggable')).toBeUndefined();
  });
});

describe('CompactList — add/remove', () => {
  it('shows add button by default', () => {
    const wrapper = mount(CompactList, { props: { modelValue: [] } });
    expect(wrapper.find('button.cl-add').exists()).toBe(true);
  });

  it('add button shows the same text as the full List (list.addItem)', () => {
    const wrapper = mount(CompactList, { props: { modelValue: [] } });
    expect(wrapper.find('button.cl-add').text()).toContain('Add Item');
  });

  it('add button emits update:modelValue with new empty object appended', async () => {
    const wrapper = mount(CompactList, { props: { modelValue: ITEMS.slice(0, 2) } });
    await wrapper.find('button.cl-add').trigger('click');
    const emitted = wrapper.emitted('update:modelValue')!;
    expect(emitted).toBeTruthy();
    expect((emitted[0][0] as any[]).length).toBe(3);
    expect((emitted[0][0] as any[])[2]).toEqual({});
  });

  it('remove button emits update:modelValue without that item', async () => {
    const wrapper = mount(CompactList, { props: { modelValue: ITEMS } });
    await wrapper.findAll('button.cl-remove')[1].trigger('click');
    const newVal = wrapper.emitted('update:modelValue')![0][0] as any[];
    expect(newVal.length).toBe(2);
    expect(newVal.find((i: any) => i.id === 2)).toBeUndefined();
  });

  it('hides remove button when items.length === minItems', () => {
    const wrapper = mount(CompactList, { props: { modelValue: [ITEMS[0]], minItems: 1 } });
    expect(wrapper.find('button.cl-remove').exists()).toBe(false);
  });

  it('hides add button when items.length === maxItems', () => {
    const wrapper = mount(CompactList, { props: { modelValue: ITEMS, maxItems: 3 } });
    expect(wrapper.find('button.cl-add').exists()).toBe(false);
  });

  it('disabled hides add and remove buttons', () => {
    const wrapper = mount(CompactList, { props: { modelValue: ITEMS, disabled: true } });
    expect(wrapper.find('button.cl-add').exists()).toBe(false);
    expect(wrapper.find('button.cl-remove').exists()).toBe(false);
  });
});

describe('CompactList — drag reorder', () => {
  it('onDrop emits reordered array', async () => {
    const wrapper = mount(CompactList, { props: { modelValue: ITEMS } });
    const vm = wrapper.vm as any;

    // Simulate drag from index 0 to index 2
    vm.dragIndex = 0;
    vm.onDrop(2);

    const emitted = wrapper.emitted('update:modelValue')!;
    expect(emitted).toBeTruthy();
    const reordered = emitted[0][0] as any[];
    expect(reordered[0].id).toBe(2);
    expect(reordered[1].id).toBe(3);
    expect(reordered[2].id).toBe(1);
  });

  it('onDrop with same source and target index does not emit', async () => {
    const wrapper = mount(CompactList, { props: { modelValue: ITEMS } });
    const vm = wrapper.vm as any;
    vm.dragIndex = 1;
    vm.onDrop(1);
    expect(wrapper.emitted('update:modelValue')).toBeFalsy();
  });

  it('onDragEnd clears dragIndex and dragOverIndex', () => {
    const wrapper = mount(CompactList, { props: { modelValue: ITEMS } });
    const vm = wrapper.vm as any;
    vm.dragIndex = 2;
    vm.dragOverIndex = 1;
    vm.onDragEnd();
    expect(vm.dragIndex).toBeNull();
    expect(vm.dragOverIndex).toBeNull();
  });
});

describe('CompactList — slot rendering', () => {
  it('renders default slot content for each item', () => {
    const wrapper = mount(CompactList, {
      props: { modelValue: ITEMS },
      slots: {
        item: '<span class="custom-item">custom</span>'
      }
    });
    expect(wrapper.findAll('.custom-item').length).toBe(3);
  });
});

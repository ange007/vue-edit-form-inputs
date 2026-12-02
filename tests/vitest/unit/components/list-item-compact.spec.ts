/**
 * Tests for ListItem compact mode — inline action buttons (move up/down/remove)
 * shown when compact=true and showHeader=false.
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ListItem from '../../../../src/components/structure/List/ListItem.vue';

const baseProps = {
  index: 0,
  title: '',
  label: 'Item 1',
  showHeader: false,
  compact: true,
  sortMode: false,
  allowSort: false,
  allowReorder: true,
  allowDuplicate: false,
  allowRemove: true,
  isFirst: false,
  isLast: false,
  isMinItems: false,
  isMaxItems: false,
  disabled: false,
  dragging: false
};

describe('ListItem — compact inline mode', () => {
  it('renders item-compact-row when compact && !showHeader', () => {
    const wrapper = mount(ListItem, {
      props: { ...baseProps },
      slots: { default: '<input class="user-input" />' }
    });
    expect(wrapper.find('.item-compact-row').exists()).toBe(true);
    expect(wrapper.find('.user-input').exists()).toBe(true);
  });

  it('renders normal item-content when not compact', () => {
    const wrapper = mount(ListItem, {
      props: { ...baseProps, compact: false },
      slots: { default: '<input class="user-input" />' }
    });
    expect(wrapper.find('.item-compact-row').exists()).toBe(false);
    expect(wrapper.find('.item-content').exists()).toBe(true);
  });

  it('renders header (and not compact-row) when showHeader=true even with compact=true', () => {
    const wrapper = mount(ListItem, {
      props: { ...baseProps, showHeader: true }
    });
    expect(wrapper.find('.item-compact-row').exists()).toBe(false);
  });

  it('shows remove button when allowRemove && !isMinItems', () => {
    const wrapper = mount(ListItem, {
      props: { ...baseProps, allowRemove: true, isMinItems: false }
    });
    expect(wrapper.find('.cl-btn-danger, .control-btn-danger').exists()).toBe(true);
  });

  it('hides remove button when isMinItems=true', () => {
    const wrapper = mount(ListItem, {
      props: { ...baseProps, allowRemove: true, isMinItems: true }
    });
    expect(wrapper.find('.control-btn-danger').exists()).toBe(false);
  });

  it('hides remove button when allowRemove=false', () => {
    const wrapper = mount(ListItem, {
      props: { ...baseProps, allowRemove: false }
    });
    expect(wrapper.find('.control-btn-danger').exists()).toBe(false);
  });

  it('emits "remove" when remove button is clicked', async () => {
    const wrapper = mount(ListItem, {
      props: { ...baseProps }
    });
    await wrapper.find('.control-btn-danger').trigger('click');
    expect(wrapper.emitted('remove')).toBeTruthy();
  });

  it('hides move-up button when isFirst=true', () => {
    const wrapper = mount(ListItem, {
      props: { ...baseProps, isFirst: true, isLast: false }
    });
    const upBtns = wrapper.findAll('.control-btn-secondary');
    // Only move-down should be present, not move-up
    expect(upBtns).toHaveLength(1);
  });

  it('hides move-down button when isLast=true', () => {
    const wrapper = mount(ListItem, {
      props: { ...baseProps, isFirst: false, isLast: true }
    });
    const btns = wrapper.findAll('.control-btn-secondary');
    expect(btns).toHaveLength(1);
  });

  it('emits move-up when up button clicked', async () => {
    const wrapper = mount(ListItem, {
      props: { ...baseProps, isFirst: false, isLast: true }
    });
    await wrapper.find('.control-btn-secondary').trigger('click');
    expect(wrapper.emitted('move-up')).toBeTruthy();
  });

  it('emits move-down when down button clicked', async () => {
    const wrapper = mount(ListItem, {
      props: { ...baseProps, isFirst: true, isLast: false }
    });
    await wrapper.find('.control-btn-secondary').trigger('click');
    expect(wrapper.emitted('move-down')).toBeTruthy();
  });

  it('applies efi-list-item--compact class', () => {
    const wrapper = mount(ListItem, {
      props: { ...baseProps }
    });
    expect(wrapper.classes()).toContain('efi-list-item--compact');
  });

  it('does not apply efi-list-item--compact when compact=false', () => {
    const wrapper = mount(ListItem, {
      props: { ...baseProps, compact: false }
    });
    expect(wrapper.classes()).not.toContain('efi-list-item--compact');
  });

  it('disables buttons when disabled=true', () => {
    const wrapper = mount(ListItem, {
      props: { ...baseProps, disabled: true }
    });
    const removeBtn = wrapper.find('.control-btn-danger');
    expect((removeBtn.element as HTMLButtonElement).disabled).toBe(true);
  });
});

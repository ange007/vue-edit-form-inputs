import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import Tabs from '../../../../src/components/structure/Tabs/index.vue';

const TAB_SCHEMA = [
  { key: 'general', label: 'General', inputs: [{ type: 'text', key: 'name', label: 'Name' }] },
  { key: 'advanced', label: 'Advanced', inputs: [{ type: 'text', key: 'code', label: 'Code' }] }
];

function makeInput(tabs = TAB_SCHEMA, options: Record<string, any> = {}) {
  return {
    getKey: () => 'tabs_input',
    getLabel: () => 'Tabs',
    getOption: (name: string, fallback: any = undefined) => options[name] ?? fallback,
    getInputs: () => [],
    toObject: () => ({ key: 'tabs_input', tabs }),
    isDisabled: () => false,
    hasErrors: () => false
  };
}

const globalStubs = {
  EditFormInputs: { template: '<div class="edit-form-stub" />' }
};

describe('Tabs', () => {
  describe('Tab selection', () => {
    it('starts with first tab active', () => {
      const wrapper = mount(Tabs, {
        props: { input: makeInput() },
        global: {
          stubs: { ...globalStubs, component: { template: '<div><slot v-for="i in 2" :name="`tab-${i-1}`" /></div>' } }
        }
      });
      expect(wrapper.vm.activeTabIndex).toBe(0);
    });

    it('selectTab changes active tab index', () => {
      const wrapper = mount(Tabs, {
        props: { input: makeInput() },
        global: { stubs: { ...globalStubs, component: { template: '<div />' } } }
      });
      wrapper.vm.selectTab(1);
      expect(wrapper.vm.activeTabIndex).toBe(1);
    });

    it('selectTab with out-of-range index does nothing', () => {
      const wrapper = mount(Tabs, {
        props: { input: makeInput() },
        global: { stubs: { ...globalStubs, component: { template: '<div />' } } }
      });
      wrapper.vm.selectTab(99);
      expect(wrapper.vm.activeTabIndex).toBe(0);
    });

    it('emits tab-changed event with correct payload', async () => {
      const wrapper = mount(Tabs, {
        props: { input: makeInput() },
        global: { stubs: { ...globalStubs, component: { template: '<div />' } } }
      });
      wrapper.vm.selectTab(1);
      await wrapper.vm.$nextTick();

      const emitted = wrapper.emitted('tab-changed');
      expect(emitted).toBeTruthy();
      expect(emitted![0][0]).toMatchObject({
        index: 1,
        previousIndex: 0,
        tab: TAB_SCHEMA[1]
      });
    });

    it('applies defaultActiveTab option on mount', async () => {
      const input = makeInput(TAB_SCHEMA, { defaultActiveTab: 1 });
      const wrapper = mount(Tabs, {
        props: { input },
        global: { stubs: { ...globalStubs, component: { template: '<div />' } } }
      });
      await wrapper.vm.$nextTick();
      expect(wrapper.vm.activeTabIndex).toBe(1);
    });
  });

  describe('Data sync', () => {
    it('initializes currentData from modelValue', () => {
      const initial = { general: { name: 'Alice' }, advanced: { code: 'A1' } };
      const wrapper = mount(Tabs, {
        props: { input: makeInput(), modelValue: initial },
        global: { stubs: { ...globalStubs, component: { template: '<div />' } } }
      });
      expect(wrapper.vm.currentData).toEqual(initial);
    });

    it('updates currentData when modelValue changes', async () => {
      const wrapper = mount(Tabs, {
        props: { input: makeInput(), modelValue: { general: { name: 'Alice' } } },
        global: { stubs: { ...globalStubs, component: { template: '<div />' } } }
      });
      await wrapper.setProps({ modelValue: { general: { name: 'Bob' } } });
      await wrapper.vm.$nextTick();
      expect(wrapper.vm.currentData.general.name).toBe('Bob');
    });

    it('does not update when modelValue is deeply equal', async () => {
      const wrapper = mount(Tabs, {
        props: { input: makeInput(), modelValue: { general: { name: 'Alice' } } },
        global: { stubs: { ...globalStubs, component: { template: '<div />' } } }
      });
      const before = wrapper.vm.currentData;
      await wrapper.setProps({ modelValue: { general: { name: 'Alice' } } });
      await wrapper.vm.$nextTick();
      expect(wrapper.vm.currentData).toEqual(before);
    });
  });

  describe('getTabData — structured mode', () => {
    it('returns tab data by key from currentData', () => {
      const wrapper = mount(Tabs, {
        props: {
          input: makeInput(),
          modelValue: { general: { name: 'Alice' }, advanced: { code: 'X1' } },
          options: { isFlatten: false }
        },
        global: { stubs: { ...globalStubs, component: { template: '<div />' } } }
      });
      const data = wrapper.vm.getTabData(0);
      expect(data).toEqual({ name: 'Alice' });
    });

    it('returns empty object for tab with no data', () => {
      const wrapper = mount(Tabs, {
        props: {
          input: makeInput(),
          modelValue: {},
          options: { isFlatten: false }
        },
        global: { stubs: { ...globalStubs, component: { template: '<div />' } } }
      });
      expect(wrapper.vm.getTabData(0)).toEqual({});
    });
  });

  describe('onTabUpdate — structured mode', () => {
    it('merges tab data into currentData under tab key', async () => {
      const wrapper = mount(Tabs, {
        props: {
          input: makeInput(),
          modelValue: { general: { name: 'Alice' }, advanced: { code: 'X1' } },
          options: { isFlatten: false }
        },
        global: { stubs: { ...globalStubs, component: { template: '<div />' } } }
      });
      wrapper.vm.onTabUpdate(0, { name: 'Bob' });
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.currentData.general).toEqual({ name: 'Bob' });
      expect(wrapper.vm.currentData.advanced).toEqual({ code: 'X1' });
    });

    it('emits structure update on tab change (wraps under tabs.key in structured mode)', async () => {
      const wrapper = mount(Tabs, {
        props: { input: makeInput(), options: { isFlatten: false } },
        global: { stubs: { ...globalStubs, component: { template: '<div />' } } }
      });
      wrapper.vm.onTabUpdate(1, { code: 'Z9' });
      await wrapper.vm.$nextTick();

      const emitted = wrapper.emitted('update:modelValue');
      expect(emitted).toBeTruthy();
      // Tabs has key='tabs_input' and structured mode → wraps payload under that key
      expect(emitted![0][0]).toHaveProperty('tabs_input.advanced', { code: 'Z9' });
    });
  });

  describe('getTabData — flatten mode', () => {
    // Clean keys, not `tab.key` - see the comment in Tabs/index.vue:323 and the test pair in
    // tabs-flatten.spec.ts.
    it('reads clear keys for the tab', () => {
      const flatData = { name: 'Alice', code: 'X1' };
      const wrapper = mount(Tabs, {
        props: {
          input: makeInput(),
          modelValue: flatData,
          options: { isFlatten: true }
        },
        global: { stubs: { ...globalStubs, component: { template: '<div />' } } }
      });
      const data = wrapper.vm.getTabData(0); // tab key = 'general'
      expect(data).toMatchObject({ name: 'Alice' });
    });
  });

  describe('onTabUpdate — flatten mode', () => {
    it('merges tab data in flatten mode without prefixing', async () => {
      const flatData = { name: 'Alice', code: 'X1' };
      const wrapper = mount(Tabs, {
        props: {
          input: makeInput(),
          modelValue: flatData,
          options: { isFlatten: true }
        },
        global: { stubs: { ...globalStubs, component: { template: '<div />' } } }
      });
      wrapper.vm.onTabUpdate(0, { name: 'Bob', age: '30' });
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.currentData.name).toBe('Bob');
      expect(wrapper.vm.currentData.age).toBe('30');
      // The data of the other tab must stay untouched.
      expect(wrapper.vm.currentData.code).toBe('X1');
    });
  });

  describe('Value prop initialization', () => {
    it('initializes currentData from value prop when modelValue is not provided', () => {
      const initial = { general: { name: 'Alice' }, advanced: { code: 'X1' } };
      const wrapper = mount(Tabs, {
        props: {
          input: makeInput(),
          value: initial
          // modelValue NOT provided — mixin default is null, falls back to value prop
        },
        global: { stubs: { ...globalStubs, component: { template: '<div />' } } }
      });
      expect(wrapper.vm.currentData).toEqual(initial);
    });
  });

  describe('Tabs resolution', () => {
    it('reads tabs from schema.tabs', () => {
      const wrapper = mount(Tabs, {
        props: { input: makeInput() },
        global: { stubs: { ...globalStubs, component: { template: '<div />' } } }
      });
      expect(wrapper.vm.tabs).toEqual(TAB_SCHEMA);
    });

    it('reads tabs from schema.items (PHP TabsInput format)', () => {
      const inputWithItems = {
        ...makeInput(),
        toObject: () => ({ key: 'tabs_input', items: TAB_SCHEMA })
      };
      const wrapper = mount(Tabs, {
        props: { input: inputWithItems },
        global: { stubs: { ...globalStubs, component: { template: '<div />' } } }
      });
      expect(wrapper.vm.tabs).toEqual(TAB_SCHEMA);
    });

    it('returns empty array for missing tabs', () => {
      const input = { ...makeInput([]), toObject: () => ({ key: 'x' }) };
      const wrapper = mount(Tabs, {
        props: { input },
        global: { stubs: { ...globalStubs, component: { template: '<div />' } } }
      });
      expect(wrapper.vm.tabs).toEqual([]);
    });
  });
});

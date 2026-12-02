import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import Section from '../../../../src/components/structure/Section/index.vue';

// Minimal mock input object with required interface
function makeInput(key = 'section_key', options: Record<string, any> = {}) {
  return {
    getKey: () => key,
    getLabel: () => 'Test Section',
    getOption: (name: string, fallback: any = undefined) => options[name] ?? fallback,
    getInputs: () => [],
    toObject: () => ({ key, label: 'Test Section', inputs: [] }),
    isDisabled: () => false,
    hasErrors: () => false
  };
}

const globalStubs = {
  EditFormInputs: { template: '<div class="edit-form-inputs-stub" />' }
};

describe('Section', () => {
  describe('Collapse behavior', () => {
    it('starts uncollapsed by default', () => {
      const wrapper = mount(Section, {
        props: { input: makeInput() },
        global: { stubs: { ...globalStubs, component: { template: '<div><slot /></div>' } } }
      });
      expect(wrapper.vm.isCollapsed).toBe(false);
    });

    it('toggleCollapse switches isCollapsed', () => {
      const wrapper = mount(Section, {
        props: { input: makeInput() },
        global: { stubs: { ...globalStubs, component: { template: '<div><slot /></div>' } } }
      });
      expect(wrapper.vm.isCollapsed).toBe(false);
      wrapper.vm.toggleCollapse();
      expect(wrapper.vm.isCollapsed).toBe(true);
      wrapper.vm.toggleCollapse();
      expect(wrapper.vm.isCollapsed).toBe(false);
    });

    it('applies defaultCollapsed option on mount', async () => {
      const input = makeInput('key', { collapsed: true, defaultCollapsed: true });
      const wrapper = mount(Section, {
        props: { input },
        global: { stubs: { ...globalStubs, component: { template: '<div><slot /></div>' } } }
      });
      await wrapper.vm.$nextTick();
      expect(wrapper.vm.isCollapsed).toBe(true);
    });
  });

  describe('resolvedAdapter', () => {
    it('returns native when uiAdapter is null', () => {
      const wrapper = mount(Section, {
        props: { input: makeInput(), uiAdapter: null },
        global: { stubs: { ...globalStubs, component: { template: '<div><slot /></div>' } } }
      });
      expect(wrapper.vm.resolvedAdapter).toBe('native');
    });

    it('returns adapter string as-is', () => {
      const wrapper = mount(Section, {
        props: { input: makeInput(), uiAdapter: 'bootstrap-vue-next' },
        global: { stubs: { ...globalStubs, component: { template: '<div><slot /></div>' } } }
      });
      expect(wrapper.vm.resolvedAdapter).toBe('bootstrap-vue-next');
    });

    it('keeps the bootstrap alias', () => {
      const wrapper = mount(Section, {
        props: { input: makeInput(), uiAdapter: 'bootstrap' },
        global: { stubs: { ...globalStubs, component: { template: '<div><slot /></div>' } } }
      });
      expect(wrapper.vm.resolvedAdapter).toBe('bootstrap');
      // The adapter is an ASYNC component, not a bare loader: a component passed
      // into <component :is> as a plain function is functional in Vue 3,
      // and Vue renders whatever it returns - a promise - as the text
      // "[object Promise]".
      expect(typeof wrapper.vm.sectionAdapter).toBe('object');
      expect(typeof wrapper.vm.sectionAdapter).not.toBe('function');
    });
  });

  // ─── Keyed section — extracts slice from parent modelValue ─────────────────

  describe('Data sync — keyed section', () => {
    it('initializes currentData by extracting section slice from modelValue', () => {
      const wrapper = mount(Section, {
        props: {
          input: makeInput('personal_info'),
          modelValue: {
            personal_info: { firstName: 'Alice', lastName: 'Smith' },
            other: 'ignored'
          }
        },
        global: { stubs: { ...globalStubs, component: { template: '<div><slot /></div>' } } }
      });
      // Must only contain section fields, not parent-level fields
      expect(wrapper.vm.currentData.firstName).toBe('Alice');
      expect(wrapper.vm.currentData.lastName).toBe('Smith');
      expect(wrapper.vm.currentData.other).toBeUndefined();
    });

    it('returns empty object when keyed section has no matching data in modelValue', () => {
      const wrapper = mount(Section, {
        props: {
          input: makeInput('my_section'),
          modelValue: { other_field: 'value' }
        },
        global: { stubs: { ...globalStubs, component: { template: '<div><slot /></div>' } } }
      });
      expect(wrapper.vm.currentData).toEqual({});
    });

    it('updates currentData slice when parent modelValue changes', async () => {
      const wrapper = mount(Section, {
        props: {
          input: makeInput('personal_info'),
          modelValue: { personal_info: { firstName: 'Alice' } }
        },
        global: { stubs: { ...globalStubs, component: { template: '<div><slot /></div>' } } }
      });
      expect(wrapper.vm.currentData.firstName).toBe('Alice');

      await wrapper.setProps({ modelValue: { personal_info: { firstName: 'Bob', lastName: 'Jones' } } });
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.currentData.firstName).toBe('Bob');
      expect(wrapper.vm.currentData.lastName).toBe('Jones');
    });

    it('does not trigger update when section slice is deeply equal', async () => {
      const wrapper = mount(Section, {
        props: {
          input: makeInput('sec'),
          modelValue: { sec: { name: 'Alice' }, other: 'a' }
        },
        global: { stubs: { ...globalStubs, component: { template: '<div><slot /></div>' } } }
      });
      expect(wrapper.vm.currentData).toEqual({ name: 'Alice' });
      // Sibling field changes but section slice is same — currentData must not change
      await wrapper.setProps({ modelValue: { sec: { name: 'Alice' }, other: 'b' } });
      await wrapper.vm.$nextTick();
      expect(wrapper.vm.currentData).toEqual({ name: 'Alice' });
    });

    it('emitUpdate wraps currentData under section key only', async () => {
      const wrapper = mount(Section, {
        props: {
          input: makeInput('personal_info'),
          modelValue: { personal_info: { firstName: 'Alice' }, other: 'value' }
        },
        global: { stubs: { ...globalStubs, component: { template: '<div><slot /></div>' } } }
      });

      wrapper.vm.emitUpdate();
      await wrapper.vm.$nextTick();

      const emitted = wrapper.emitted('update:modelValue');
      expect(emitted).toBeTruthy();
      // Must emit wrapped under the section key
      expect(emitted![0][0]).toHaveProperty('personal_info');
      expect(emitted![0][0].personal_info).toEqual({ firstName: 'Alice' });
      // Must NOT include sibling parent fields in the emit
      expect(emitted![0][0]).not.toHaveProperty('other');
    });

    it('onNestedUpdate stores data and emits wrapped under key', async () => {
      const wrapper = mount(Section, {
        props: { input: makeInput('sec'), modelValue: { sec: {} } },
        global: { stubs: { ...globalStubs, component: { template: '<div><slot /></div>' } } }
      });

      wrapper.vm.onNestedUpdate({ a: 1, b: 2 });
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.currentData).toEqual({ a: 1, b: 2 });
      const emitted = wrapper.emitted('update:modelValue');
      expect(emitted![0][0]).toEqual({ sec: { a: 1, b: 2 } });
    });
  });

  // ─── Keyless section — transparent passthrough ─────────────────────────────

  describe('Data sync — keyless section (transparent)', () => {
    it('initializes currentData with full parent modelValue when keyless', () => {
      const wrapper = mount(Section, {
        props: {
          input: makeInput(''), // keyless
          modelValue: { firstName: 'Alice', lastName: 'Smith' }
        },
        global: { stubs: { ...globalStubs, component: { template: '<div><slot /></div>' } } }
      });
      expect(wrapper.vm.currentData.firstName).toBe('Alice');
      expect(wrapper.vm.currentData.lastName).toBe('Smith');
    });

    it('updates currentData with full parent data when keyless and modelValue changes', async () => {
      const wrapper = mount(Section, {
        props: {
          input: makeInput(''),
          modelValue: { field: 'original' }
        },
        global: { stubs: { ...globalStubs, component: { template: '<div><slot /></div>' } } }
      });
      expect(wrapper.vm.currentData.field).toBe('original');

      await wrapper.setProps({ modelValue: { field: 'updated', extra: 'new' } });
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.currentData.field).toBe('updated');
      expect(wrapper.vm.currentData.extra).toBe('new');
    });

    it('emitUpdate does NOT wrap under empty key when keyless', async () => {
      const wrapper = mount(Section, {
        props: {
          input: makeInput(''), // keyless
          modelValue: { sectionText: 'hello' }
        },
        global: { stubs: { ...globalStubs, component: { template: '<div><slot /></div>' } } }
      });
      wrapper.vm.emitUpdate();
      await wrapper.vm.$nextTick();

      const emitted = wrapper.emitted('update:modelValue');
      expect(emitted).toBeTruthy();
      // Must NOT have empty string key (the bug: { "": { sectionText } })
      expect(Object.keys(emitted![0][0])).not.toContain('');
      // Must pass through data directly at top level
      expect(emitted![0][0].sectionText).toBe('hello');
    });

    it('onNestedUpdate emits data passthrough without wrapping when keyless', async () => {
      const wrapper = mount(Section, {
        props: {
          input: makeInput(''), // keyless
          modelValue: { a: 1 }
        },
        global: { stubs: { ...globalStubs, component: { template: '<div><slot /></div>' } } }
      });

      wrapper.vm.onNestedUpdate({ a: 99, b: 2 });
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.currentData).toEqual({ a: 99, b: 2 });
      const emitted = wrapper.emitted('update:modelValue');
      // Must emit flat data (no wrapper key)
      expect(emitted![0][0]).toEqual({ a: 99, b: 2 });
    });

    it('REGRESSION: keyless section never creates recursive "" key nesting', async () => {
      /**
       * REPORTED BUG:
       *   section: { "": { sectionText: "rtyyttt", "": { sectionText: "rtyyttt", "": {...} } } }
       *
       * Root cause: emitUpdate did { ['']: data } = { "": data },
       *   parent merged it back, Section received { "": { sectionText } },
       *   next emit wrapped again → recursive nesting.
       *
       * Fix: keyless section emits { ...data } without any wrapper key.
       */
      const wrapper = mount(Section, {
        props: {
          input: makeInput(''), // keyless — schema has no key property
          modelValue: { sectionText: 'typing...' }
        },
        global: { stubs: { ...globalStubs, component: { template: '<div><slot /></div>' } } }
      });

      // First update cycle
      wrapper.vm.onNestedUpdate({ sectionText: 'typing...' });
      await wrapper.vm.$nextTick();

      const firstPayload = wrapper.emitted('update:modelValue')![0][0] as any;
      expect(Object.keys(firstPayload)).not.toContain('');
      expect(firstPayload.sectionText).toBe('typing...');

      // Simulate what parent would send back after merging
      await wrapper.setProps({ modelValue: firstPayload });
      await wrapper.vm.$nextTick();

      // Second update cycle — must not compound the nesting
      wrapper.vm.onNestedUpdate({ sectionText: 'still typing' });
      await wrapper.vm.$nextTick();

      const allEmits = wrapper.emitted('update:modelValue')!;
      const secondPayload = allEmits[allEmits.length - 1][0];

      // Absolute guard: no empty key at any depth
      expect(Object.keys(secondPayload)).not.toContain('');
      expect(secondPayload.sectionText).toBe('still typing');
      // Not nested: value must be a string, not an object tree
      expect(typeof secondPayload.sectionText).toBe('string');
    });
  });
});

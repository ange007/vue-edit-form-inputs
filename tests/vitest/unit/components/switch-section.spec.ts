import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import SwitchSection from '../../../../src/components/structure/SwitchSection.vue';

function makeSwitchInput(key = 'feature', opts: Record<string, any> = {}, inputs: any[] = []) {
  return {
    getKey: () => key,
    getLabel: () => 'Enable Feature',
    getOption: (name: string, fallback: any = undefined) => {
      const defaults: Record<string, any> = {
        defaultEnabled: false,
        clearDataOnDisable: false,
        showDescription: true,
        useCardStyling: true,
        description: '',
        contentLabel: '',
        showAlternativeContent: false,
        alternativeText: 'Section is disabled',
        ...opts
      };
      return name in defaults ? defaults[name] : fallback;
    },
    getInputs: () => inputs,
    toObject: () => ({ key, inputs }),
    isDisabled: () => false,
    hasErrors: () => false
  };
}

const globalStubs = {
  EditFormInputs: { template: '<div class="eft-stub" />' }
};

describe('SwitchSection', () => {
  describe('Initialization', () => {
    it('starts disabled by default (defaultEnabled: false)', () => {
      const wrapper = mount(SwitchSection, {
        props: { input: makeSwitchInput(), value: {} },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.isEnabled).toBe(false);
    });

    it('starts enabled when defaultEnabled option is true', () => {
      const wrapper = mount(SwitchSection, {
        props: { input: makeSwitchInput('f', { defaultEnabled: true }), value: {} },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.isEnabled).toBe(true);
    });

    it('reads enabled state from modelValue', () => {
      const wrapper = mount(SwitchSection, {
        props: {
          input: makeSwitchInput(),
          modelValue: { enabled: true, data: { option: 'val' } }
        },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.isEnabled).toBe(true);
    });

    it('reads data from modelValue', () => {
      const wrapper = mount(SwitchSection, {
        props: {
          input: makeSwitchInput(),
          modelValue: { enabled: true, data: { setting1: 'yes', setting2: 42 } }
        },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.currentData).toEqual({ setting1: 'yes', setting2: 42 });
    });

    it('starts with empty currentData when modelValue has no data key', () => {
      const wrapper = mount(SwitchSection, {
        props: { input: makeSwitchInput(), modelValue: { enabled: false } },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.currentData).toEqual({});
    });

    it('updates state reactively when modelValue changes', async () => {
      const wrapper = mount(SwitchSection, {
        props: {
          input: makeSwitchInput(),
          modelValue: { enabled: false, data: {} }
        },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.isEnabled).toBe(false);

      await wrapper.setProps({ modelValue: { enabled: true, data: { x: 1 } } });
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.isEnabled).toBe(true);
      expect(wrapper.vm.currentData).toEqual({ x: 1 });
    });
  });

  describe('shouldShowSection computed', () => {
    it('shows section when isEnabled is true', () => {
      const wrapper = mount(SwitchSection, {
        props: {
          input: makeSwitchInput(),
          modelValue: { enabled: true, data: {} }
        },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.shouldShowSection).toBe(true);
    });

    it('hides section when isEnabled is false', () => {
      const wrapper = mount(SwitchSection, {
        props: {
          input: makeSwitchInput(),
          modelValue: { enabled: false, data: {} }
        },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.shouldShowSection).toBe(false);
    });
  });

  describe('onSwitchChange()', () => {
    it('clears data when clearDataOnDisable option is true and switch is turned off', async () => {
      const wrapper = mount(SwitchSection, {
        props: {
          input: makeSwitchInput('f', { clearDataOnDisable: true }),
          modelValue: { enabled: true, data: { option1: 'abc', option2: 99 } }
        },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.currentData).toEqual({ option1: 'abc', option2: 99 });

      // Disable the switch
      wrapper.vm.isEnabled = false;
      wrapper.vm.onSwitchChange();
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.currentData).toEqual({});
    });

    it('emits update:modelValue via onNestedUpdate when clearDataOnDisable fires', () => {
      const wrapper = mount(SwitchSection, {
        props: {
          input: makeSwitchInput('feature', { clearDataOnDisable: true }),
          modelValue: { enabled: true, data: { v: 1 } }
        },
        global: { stubs: globalStubs }
      });
      wrapper.vm.isEnabled = false;
      wrapper.vm.onSwitchChange();

      const emitted = wrapper.emitted('update:modelValue');
      expect(emitted).toBeTruthy();
      const payload = emitted![emitted!.length - 1][0] as any;
      expect(payload).toHaveProperty('feature');
      expect(payload.feature.enabled).toBe(false);
      expect(payload.feature.data).toEqual({});
    });

    it('does NOT clear data when clearDataOnDisable is false', async () => {
      const wrapper = mount(SwitchSection, {
        props: {
          input: makeSwitchInput('f', { clearDataOnDisable: false }),
          modelValue: { enabled: true, data: { important: 'data' } }
        },
        global: { stubs: globalStubs }
      });
      wrapper.vm.isEnabled = false;
      wrapper.vm.onSwitchChange();
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.currentData).toEqual({ important: 'data' });
    });
  });

  describe('onNestedUpdate(data)', () => {
    it('updates currentData with new values', () => {
      const wrapper = mount(SwitchSection, {
        props: {
          input: makeSwitchInput(),
          modelValue: { enabled: true, data: { field1: 'old', field2: 'kept' } }
        },
        global: { stubs: globalStubs }
      });
      wrapper.vm.onNestedUpdate({ field1: 'new', field2: 'kept' });
      expect(wrapper.vm.currentData).toEqual({ field1: 'new', field2: 'kept' });
    });

    it('emits update:modelValue with { [key]: { enabled, data } } format', () => {
      const wrapper = mount(SwitchSection, {
        props: {
          input: makeSwitchInput('advancedFeature'),
          modelValue: { enabled: true, data: {} }
        },
        global: { stubs: globalStubs }
      });
      wrapper.vm.onNestedUpdate({ setting: 'value', count: 5 });

      const emitted = wrapper.emitted('update:modelValue');
      expect(emitted).toBeTruthy();
      const payload = emitted![emitted!.length - 1][0] as any;
      expect(payload).toHaveProperty('advancedFeature');
      expect(payload.advancedFeature).toEqual({
        enabled: true,
        data: { setting: 'value', count: 5 }
      });
    });

    it('emits all 4 events', () => {
      const wrapper = mount(SwitchSection, {
        props: {
          input: makeSwitchInput(),
          modelValue: { enabled: true, data: {} }
        },
        global: { stubs: globalStubs }
      });
      wrapper.vm.onNestedUpdate({ x: 1 });

      expect(wrapper.emitted('update:modelValue')).toBeTruthy();
      expect(wrapper.emitted('update:value')).toBeTruthy();
      expect(wrapper.emitted('update:data')).toBeTruthy();
      expect(wrapper.emitted('input')).toBeTruthy();
    });

    it('preserves enabled state in emitted payload', () => {
      const wrapper = mount(SwitchSection, {
        props: {
          input: makeSwitchInput('f'),
          modelValue: { enabled: true, data: { x: 0 } }
        },
        global: { stubs: globalStubs }
      });
      wrapper.vm.onNestedUpdate({ x: 99 });

      const payload = (wrapper.emitted('update:modelValue')![0][0] as any).f;
      expect(payload.enabled).toBe(true); // enabled state preserved
      expect(payload.data.x).toBe(99);
    });

    it('reflects disabled enabled state correctly in payload', () => {
      const wrapper = mount(SwitchSection, {
        props: {
          input: makeSwitchInput('f'),
          modelValue: { enabled: false, data: {} }
        },
        global: { stubs: globalStubs }
      });
      wrapper.vm.onNestedUpdate({ y: 'hello' });

      const payload = (wrapper.emitted('update:modelValue')![0][0] as any).f;
      expect(payload.enabled).toBe(false);
    });
  });

  describe('computed options', () => {
    it('reads switchLabel from input.getLabel()', () => {
      const input = makeSwitchInput();
      const wrapper = mount(SwitchSection, {
        props: { input, value: {} },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.switchLabel).toBe('Enable Feature');
    });

    it('reads switchDescription from options', () => {
      const wrapper = mount(SwitchSection, {
        props: {
          input: makeSwitchInput('f', { description: 'Enable advanced settings' }),
          value: {}
        },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.switchDescription).toBe('Enable advanced settings');
    });

    it('hasNestedInputs is false when no inputs', () => {
      const wrapper = mount(SwitchSection, {
        props: { input: makeSwitchInput(), value: {} },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.hasNestedInputs).toBe(false);
    });

    it('hasNestedInputs is true when inputs are defined', () => {
      const wrapper = mount(SwitchSection, {
        props: {
          input: makeSwitchInput('f', {}, [
            { key: 'option1', type: 'text' },
            { key: 'option2', type: 'select' }
          ]),
          value: {}
        },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.hasNestedInputs).toBe(true);
    });
  });
});

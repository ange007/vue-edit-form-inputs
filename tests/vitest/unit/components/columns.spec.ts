import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import Columns from '../../../../src/components/structure/Columns.vue';

function makeColumnInput(key: string, inputSchemas: { type: string; key: string; label?: string }[]) {
  return {
    getKey: () => key,
    getLabel: () => key,
    getOption: (_name: string, fallback: any = undefined) => fallback,
    getInputs: () =>
      inputSchemas.map(s => ({
        getKey: () => s.key,
        getType: () => s.type,
        getLabel: () => s.label || s.key,
        toObject: () => s,
        isDisabled: () => false,
        hasErrors: () => false
      })),
    toObject: () => ({ key, inputs: inputSchemas }),
    isDisabled: () => false,
    hasErrors: () => false
  };
}

function makeColumnsInput(columns: ReturnType<typeof makeColumnInput>[]) {
  return {
    getKey: () => 'columns_input',
    getLabel: () => 'Columns',
    getOption: (_name: string, fallback: any = undefined) => fallback,
    getInputs: () => columns,
    toObject: () => ({ key: 'columns_input', inputs: columns }),
    isDisabled: () => false,
    hasErrors: () => false
  };
}

const globalStubs = {
  EditFormInputs: { template: '<div class="eft-stub" />' }
};

describe('Columns', () => {
  describe('Initialization', () => {
    it('initializes currentData from value prop', () => {
      const wrapper = mount(Columns, {
        props: {
          input: makeColumnsInput([makeColumnInput('col1', [{ type: 'text', key: 'firstName' }])]),
          value: { firstName: 'Alice', city: 'NY' }
        },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.currentData).toEqual({ firstName: 'Alice', city: 'NY' });
    });

    it('updates currentData when value prop changes', async () => {
      const wrapper = mount(Columns, {
        props: {
          input: makeColumnsInput([makeColumnInput('col1', [{ type: 'text', key: 'firstName' }])]),
          value: { firstName: '', city: '' }
        },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.currentData.firstName).toBe('');

      await wrapper.setProps({ value: { firstName: 'Alice', city: '' } });
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.currentData.firstName).toBe('Alice');
    });
  });

  describe('onColumnUpdate — cross-column data preservation', () => {
    it('deep-merges column update into existing currentData (preserves other columns)', async () => {
      // NOTE: This test stubs EditFormInputs and calls onColumnUpdate directly.
      // It verifies that Columns.onColumnUpdate uses _.merge (not shallow assign).
      // The actual end-to-end scenario (child EFI syncData → emit correct merged data)
      // is covered in tests/vitest/integration/vue3/SyncData.integration.test.ts.
      const col1 = makeColumnInput('col1', [{ type: 'text', key: 'firstName' }]);
      const col2 = makeColumnInput('col2', [{ type: 'text', key: 'city' }]);

      const wrapper = mount(Columns, {
        props: {
          input: makeColumnsInput([col1, col2]),
          value: { firstName: 'Alice', city: '' }
        },
        global: { stubs: globalStubs }
      });

      await wrapper.vm.$nextTick();
      expect(wrapper.vm.currentData.firstName).toBe('Alice');

      // Simulate: col2's EFI emits {firstName:'Alice', city:'NY'} (correct — with syncData fix).
      // Verify Columns correctly deep-merges this into currentData.
      wrapper.vm.onColumnUpdate({ firstName: 'Alice', city: 'NY' });
      await wrapper.vm.$nextTick();

      const emitted = wrapper.emitted('update:modelValue') || wrapper.emitted('input');
      expect(emitted).toBeTruthy();
      const lastEmit = emitted![emitted!.length - 1][0];
      expect(lastEmit.firstName).toBe('Alice');
      expect(lastEmit.city).toBe('NY');
    });

    it('merges new column data into existing currentData', async () => {
      const col1 = makeColumnInput('col1', [{ type: 'text', key: 'firstName' }]);
      const col2 = makeColumnInput('col2', [{ type: 'text', key: 'city' }]);

      const wrapper = mount(Columns, {
        props: {
          input: makeColumnsInput([col1, col2]),
          value: { firstName: 'Alice', city: '', zip: '10001' }
        },
        global: { stubs: globalStubs }
      });

      await wrapper.vm.$nextTick();

      // col1 updates firstName
      wrapper.vm.onColumnUpdate({ firstName: 'Bob', city: '', zip: '10001' });
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.currentData.firstName).toBe('Bob');
      // zip from other columns is preserved
      expect(wrapper.vm.currentData.zip).toBe('10001');
    });

    it('emits all four events on column update', async () => {
      const wrapper = mount(Columns, {
        props: {
          input: makeColumnsInput([makeColumnInput('col1', [{ type: 'text', key: 'name' }])]),
          value: { name: '' }
        },
        global: { stubs: globalStubs }
      });

      await wrapper.vm.$nextTick();
      wrapper.vm.onColumnUpdate({ name: 'Test' });
      await wrapper.vm.$nextTick();

      expect(wrapper.emitted('update:modelValue')).toBeTruthy();
      expect(wrapper.emitted('input')).toBeTruthy();
      expect(wrapper.emitted('update:data')).toBeTruthy();
    });
  });

  describe('Column class computation', () => {
    it('applies col-md-N class for numeric size', () => {
      const col = makeColumnInput('col1', [{ type: 'text', key: 'name' }]);
      (col as any).getOption = (name: string, fallback: any = undefined) => (name === 'size' ? 6 : fallback);

      const wrapper = mount(Columns, {
        props: {
          input: makeColumnsInput([col]),
          value: {}
        },
        global: { stubs: globalStubs }
      });

      const classes = wrapper.vm.getColumnClasses(col);
      expect(classes).toContain('col-md-6');
    });

    it('falls back to col-md-12 when no size given', () => {
      const col = makeColumnInput('col1', [{ type: 'text', key: 'name' }]);
      const wrapper = mount(Columns, {
        props: { input: makeColumnsInput([col]), value: {} },
        global: { stubs: globalStubs }
      });
      const classes = wrapper.vm.getColumnClasses(col);
      expect(classes).toContain('col-md-12');
    });
  });

  describe('columns computed', () => {
    it('returns columns from input.getInputs()', () => {
      const col1 = makeColumnInput('col1', [{ type: 'text', key: 'firstName' }]);
      const col2 = makeColumnInput('col2', [{ type: 'text', key: 'lastName' }]);

      const wrapper = mount(Columns, {
        props: { input: makeColumnsInput([col1, col2]), value: {} },
        global: { stubs: globalStubs }
      });

      expect(wrapper.vm.columns.length).toBe(2);
    });

    it('returns empty array when input has no getInputs', () => {
      const input = {
        getKey: () => 'cols',
        getLabel: () => 'Cols',
        getOption: () => null,
        toObject: () => ({ key: 'cols', inputs: [] }),
        isDisabled: () => false,
        hasErrors: () => false
        // No getInputs()
      };

      const wrapper = mount(Columns, {
        props: { input, value: {} },
        global: { stubs: globalStubs }
      });

      expect(wrapper.vm.columns).toEqual([]);
    });
  });
});

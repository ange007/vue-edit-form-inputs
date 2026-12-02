/**
 * Real integration tests for the syncData / prop watcher fix.
 *
 * Context:
 *   When Columns passes `:model-value="currentData"` to child EditFormInputs (EFIs),
 *   the child EFI's formStore must stay in sync with the parent's data. Without the fix,
 *   col2's EFI would have stale data (e.g. name:'') in its formStore. When the user typed
 *   in city, col2 would emit {name:'', city:'NY'} — wiping 'Alice' via _.merge.
 *
 * Fix: EditFormInputs.vue has a prop watcher that calls composable.syncData(newVal) whenever
 *   modelValue/value changes. This merges the parent data into the child's formStore.
 *
 * These tests verify the fix actually works (unlike Columns.spec.ts which stubs child EFIs).
 */

import { shallowMount } from '@vue/test-utils';
import { describe, it, expect } from 'vitest';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

const globalStubs = {
  TextInput: true,
  TextareaInput: true,
  SelectInput: true,
  Section: true,
  Tabs: true,
  Columns: true,
  MultiLangSection: true,
  SwitchSection: true,
  List: true
};

describe('EditFormInputs: prop watcher + syncData integration', () => {
  describe('syncData: formStore reflects incoming modelValue changes', () => {
    it('formStore has correct values after initial modelValue prop is set', async () => {
      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema: [
            { type: 'text', key: 'name' },
            { type: 'text', key: 'city' }
          ],
          modelValue: { name: 'Alice', city: 'NY' }
        },
        global: { stubs: globalStubs }
      });

      await wrapper.vm.$nextTick();

      expect(wrapper.vm.data.name).toBe('Alice');
      expect(wrapper.vm.data.city).toBe('NY');
    });

    it('formStore updates when modelValue prop changes (prop watcher fires syncData)', async () => {
      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema: [
            { type: 'text', key: 'name' },
            { type: 'text', key: 'city' }
          ],
          modelValue: { name: 'Alice', city: '' }
        },
        global: { stubs: globalStubs }
      });

      await wrapper.vm.$nextTick();
      expect(wrapper.vm.data.name).toBe('Alice');
      expect(wrapper.vm.data.city).toBe('');

      // Parent passes updated data (e.g. col1 updated name → Columns emits → parent sends back down)
      await wrapper.setProps({ modelValue: { name: 'Alice', city: 'NY' } });
      await wrapper.vm.$nextTick();

      // Prop watcher fired syncData → formStore.mergeData was called
      expect(wrapper.vm.data.name).toBe('Alice');
      expect(wrapper.vm.data.city).toBe('NY');
    });

    it('formStore preserves existing keys not present in incoming prop update', async () => {
      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema: [
            { type: 'text', key: 'name' },
            { type: 'text', key: 'city' },
            { type: 'text', key: 'zip' }
          ],
          modelValue: { name: 'Alice', city: '', zip: '10001' }
        },
        global: { stubs: globalStubs }
      });

      await wrapper.vm.$nextTick();

      // Update only name and city
      await wrapper.setProps({ modelValue: { name: 'Bob', city: 'LA', zip: '10001' } });
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.data.name).toBe('Bob');
      expect(wrapper.vm.data.city).toBe('LA');
      expect(wrapper.vm.data.zip).toBe('10001'); // preserved
    });
  });

  describe('The stale data overwrite bug: prevented by prop watcher + syncData', () => {
    it('onInput after prop update emits data with BOTH the synced value and the new input', async () => {
      /**
       * This is THE critical regression test.
       *
       * Bug scenario (without fix):
       *   col2's EFI starts with {name:'', city:''} in formStore (initial stale state).
       *   User types 'NY' in city.
       *   col2 emits {name:'', city:'NY'}.
       *   Columns.onColumnUpdate: _.merge({name:'Alice'}, {name:'', city:'NY'}) = {name:'', city:'NY'}
       *   'Alice' is wiped.
       *
       * Fix scenario (with prop watcher + syncData):
       *   Columns passes :model-value="{name:'Alice', city:''}" to col2's EFI.
       *   Prop watcher fires → syncData({name:'Alice', city:''}) → formStore has {name:'Alice', city:''}.
       *   User types 'NY' in city.
       *   col2 emits {name:'Alice', city:'NY'}.
       *   'Alice' is preserved.
       */
      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema: [
            { type: 'text', key: 'name' },
            { type: 'text', key: 'city' }
          ],
          // Stale initial state: col2 EFI received no initial value (or empty)
          modelValue: { name: '', city: '' }
        },
        global: { stubs: globalStubs }
      });

      await wrapper.vm.$nextTick();
      expect(wrapper.vm.data.name).toBe('');

      // Simulate: Columns passes the correct parent data to col2's EFI via prop
      // (this happens after col1 updates name → Columns emits → parent passes back down)
      await wrapper.setProps({ modelValue: { name: 'Alice', city: '' } });
      await wrapper.vm.$nextTick();

      // syncData ran → formStore now knows about 'Alice'
      expect(wrapper.vm.data.name).toBe('Alice');

      // User types 'NY' in the city field
      wrapper.vm.onInput('NY', { getKey: () => 'city' }, 0);
      await wrapper.vm.$nextTick();

      // formStore must have BOTH Alice (from sync) AND NY (from new input)
      expect(wrapper.vm.data.name).toBe('Alice'); // NOT '' (the stale value)
      expect(wrapper.vm.data.city).toBe('NY');
    });

    it('sequential updates across fields never lose data from other fields', async () => {
      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema: [
            { type: 'text', key: 'field1' },
            { type: 'text', key: 'field2' },
            { type: 'text', key: 'field3' }
          ],
          modelValue: { field1: 'v1', field2: 'v2', field3: 'v3' }
        },
        global: { stubs: globalStubs }
      });

      await wrapper.vm.$nextTick();

      // Simulate parent passing updated data after some external change
      await wrapper.setProps({ modelValue: { field1: 'V1', field2: 'v2', field3: 'v3' } });
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.data.field1).toBe('V1');
      expect(wrapper.vm.data.field2).toBe('v2');
      expect(wrapper.vm.data.field3).toBe('v3');

      // User updates field2
      wrapper.vm.onInput('V2', { getKey: () => 'field2' }, 0);
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.data.field1).toBe('V1'); // preserved
      expect(wrapper.vm.data.field2).toBe('V2'); // updated
      expect(wrapper.vm.data.field3).toBe('v3'); // preserved
    });
  });

  describe('syncData: no-op when data is already equal', () => {
    it('does not mutate formStore when setProps passes identical data', async () => {
      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema: [{ type: 'text', key: 'name' }],
          modelValue: { name: 'Alice' }
        },
        global: { stubs: globalStubs }
      });

      await wrapper.vm.$nextTick();
      const dataBefore = { ...wrapper.vm.data };

      // Pass identical data — syncData should skip mergeData (isEqual guard)
      await wrapper.setProps({ modelValue: { name: 'Alice' } });
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.data).toEqual(dataBefore);
    });
  });

  describe('edit record A -> add new record in the same mounted form', () => {
    const schema = [
      { type: 'text', key: 'name' },
      { type: 'text', key: 'email' },
      { type: 'text', key: 'note' }
    ];

    it('values of A that the new model lacks are gone from the store and from the next emit', async () => {
      const wrapper = shallowMount(EditFormInputs as any, {
        props: { schema, modelValue: { id: 7, name: 'A', email: 'a@x.io', note: 'x' } },
        global: { stubs: globalStubs }
      });

      await wrapper.vm.$nextTick();
      expect(wrapper.vm.data.name).toBe('A');

      // "Add": the parent hands a blank model with only the keys it has defaults for
      await wrapper.setProps({ modelValue: { note: '' } });
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.data.name).toBeUndefined();
      expect(wrapper.vm.data.email).toBeUndefined();
      expect(wrapper.vm.data.id).toBeUndefined();

      // The first keystroke in any field must not re-emit A's values into the new record
      wrapper.vm.onInput('typed', { getKey: () => 'note' }, 2);
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.data).toEqual({ note: 'typed' });
    });

    it('an empty model object clears the form', async () => {
      const wrapper = shallowMount(EditFormInputs as any, {
        props: { schema, modelValue: { name: 'A', note: 'x' } },
        global: { stubs: globalStubs }
      });

      await wrapper.vm.$nextTick();
      await wrapper.setProps({ modelValue: {} });
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.data.name).toBeUndefined();
      expect(wrapper.vm.data.note).toBeUndefined();
    });

    it('a partial update of the SAME record still keeps the other languages of a multilang value', async () => {
      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema: [{ type: 'text', key: 'title' }],
          modelValue: { id: 7, title: { en: 'Hello', uk: 'Привіт' } }
        },
        global: { stubs: globalStubs }
      });

      await wrapper.vm.$nextTick();
      await wrapper.setProps({ modelValue: { id: 7, title: { en: 'Hi' } } });
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.data.title).toEqual({ en: 'Hi', uk: 'Привіт' });
    });
  });
});

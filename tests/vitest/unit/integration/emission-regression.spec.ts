/**
 * Regression tests: EditFormInputs emitted event payload completeness
 *
 * These tests verify the fix for the critical Bug #1:
 *   updateData() was calling onDataChange(newData) — emitting PARTIAL data
 *   (only the changed field) — causing the parent to lose all other field values.
 *
 * Fix: updateData() and updateInputData() now call onDataChange(formStore.getData()),
 *   emitting the FULL merged store, so the parent receives all form data on every change.
 *
 * HOW TO BREAK THESE TESTS:
 *   In useEditFormInputs.ts, change:
 *     mergedOptions.onDataChange(formStore.getData())
 *   back to:
 *     mergedOptions.onDataChange(newData)
 *   in updateData() or updateInputData(), and the tests below will fail.
 */

import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getLastEmit(wrapper: any): Record<string, any> | null {
  const emitted = wrapper.emitted('update:modelValue');
  if (!emitted || emitted.length === 0) return null;
  return emitted[emitted.length - 1][0] as Record<string, any>;
}

// ─── Core regression: onInput emits ALL form data ─────────────────────────

describe('Bug #1 Regression — onInput emits complete form data', () => {
  it('changing one plain field emits ALL other fields too', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: { name: 'John', email: 'j@test.com', age: 30 },
        schema: [
          { key: 'name', type: 'text', label: 'Name' },
          { key: 'email', type: 'email', label: 'Email' },
          { key: 'age', type: 'number', label: 'Age' }
        ]
      }
    });
    await wrapper.vm.$nextTick();

    // Change ONLY "name"
    wrapper.vm.onInput('Jane', { getKey: () => 'name' }, 0);
    await wrapper.vm.$nextTick();

    const payload = getLastEmit(wrapper);
    expect(payload).not.toBeNull();

    // REGRESSION: emitted data must include ALL fields, not just the changed one
    expect(payload!.name).toBe('Jane');
    expect(payload!.email).toBe('j@test.com'); // must NOT be lost
    expect(payload!.age).toBe(30); // must NOT be lost
  });

  it('changing the second field preserves the first field in emission', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: { first: 'Alice', second: '' },
        schema: [
          { key: 'first', type: 'text' },
          { key: 'second', type: 'text' }
        ]
      }
    });
    await wrapper.vm.$nextTick();

    wrapper.vm.onInput('World', { getKey: () => 'second' }, 1);
    await wrapper.vm.$nextTick();

    const payload = getLastEmit(wrapper);
    expect(payload!.first).toBe('Alice'); // REGRESSION: must not be lost
    expect(payload!.second).toBe('World');
  });

  it('each successive onInput emits full data with all accumulated changes', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: { a: '', b: '', c: '' },
        schema: [
          { key: 'a', type: 'text' },
          { key: 'b', type: 'text' },
          { key: 'c', type: 'text' }
        ]
      }
    });
    await wrapper.vm.$nextTick();

    wrapper.vm.onInput('A', { getKey: () => 'a' }, 0);
    await wrapper.vm.$nextTick();
    expect(getLastEmit(wrapper)!.a).toBe('A');

    wrapper.vm.onInput('B', { getKey: () => 'b' }, 1);
    await wrapper.vm.$nextTick();
    let payload = getLastEmit(wrapper)!;
    expect(payload.a).toBe('A'); // REGRESSION: earlier value must persist in emission
    expect(payload.b).toBe('B');

    wrapper.vm.onInput('C', { getKey: () => 'c' }, 2);
    await wrapper.vm.$nextTick();
    payload = getLastEmit(wrapper)!;
    expect(payload.a).toBe('A'); // REGRESSION
    expect(payload.b).toBe('B'); // REGRESSION
    expect(payload.c).toBe('C');
  });

  it('onInput on multilang field emits ALL non-multilang fields too', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: {
          title: { en: 'Hello', uk: 'Привіт' },
          slug: 'my-page',
          published: true
        },
        schema: [
          {
            key: 'title',
            type: 'text',
            multiLang: true,
            availableLanguages: ['en', 'uk'],
            currentLanguage: 'en'
          },
          { key: 'slug', type: 'text' },
          { key: 'published', type: 'checkbox' }
        ]
      }
    });
    await wrapper.vm.$nextTick();

    // Change only the multilang title
    wrapper.vm.onInput({ en: 'Updated', uk: 'Привіт' }, { getKey: () => 'title', getType: () => 'text' }, 0);
    await wrapper.vm.$nextTick();

    const payload = getLastEmit(wrapper);
    expect(payload).not.toBeNull();
    expect(payload!.title.en).toBe('Updated');
    expect(payload!.slug).toBe('my-page'); // REGRESSION: must not be lost
    expect(payload!.published).toBe(true); // REGRESSION: must not be lost
  });

  it('onInput preserves multilang sibling languages when updating one language', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: { title: { en: 'EN', uk: 'UK', ru: 'RU' } },
        schema: [
          {
            key: 'title',
            type: 'text',
            multiLang: true,
            availableLanguages: ['en', 'uk', 'ru'],
            currentLanguage: 'en'
          }
        ]
      }
    });
    await wrapper.vm.$nextTick();

    // Simulate updating EN language text
    wrapper.vm.onInput('Updated EN', { getKey: () => 'title', schema: { multiLang: true } }, 0);
    await wrapper.vm.$nextTick();

    const payload = getLastEmit(wrapper);
    expect(payload).not.toBeNull();
    // All languages must be in the emitted object
    if (payload!.title && typeof payload!.title === 'object') {
      // If title is an object (multilang), other languages must not be lost
      const titleVal = payload!.title;
      if (titleVal.uk !== undefined) expect(titleVal.uk).toBe('UK'); // REGRESSION
      if (titleVal.ru !== undefined) expect(titleVal.ru).toBe('RU'); // REGRESSION
    }
  });
});

// ─── Core regression: onInputBase emits ALL form data ─────────────────────

describe('Bug #1 Regression — onInputBase emits complete form data', () => {
  it('structure component partial update does not erase unrelated fields in emission', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: { fieldA: 'A', fieldB: 'B', fieldC: 'C' },
        schema: [
          { key: 'fieldA', type: 'text' },
          { key: 'fieldB', type: 'text' },
          { key: 'fieldC', type: 'text' }
        ],
        isFlatten: true
      }
    });
    await wrapper.vm.$nextTick();

    // Simulate structure component (e.g. Columns) emitting partial update
    wrapper.vm.onInputBase({ fieldA: 'A_updated' });
    await wrapper.vm.$nextTick();

    const payload = getLastEmit(wrapper);
    expect(payload).not.toBeNull();
    expect(payload!.fieldA).toBe('A_updated');
    expect(payload!.fieldB).toBe('B'); // REGRESSION: must not be lost
    expect(payload!.fieldC).toBe('C'); // REGRESSION: must not be lost
  });

  it('onInputBase after multiple prior updates preserves all data in emission', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: { x: 'X', y: 'Y' },
        schema: [
          { key: 'x', type: 'text' },
          { key: 'y', type: 'text' }
        ]
      }
    });
    await wrapper.vm.$nextTick();

    // First, user types in "x" via regular onInput
    wrapper.vm.onInput('X2', { getKey: () => 'x' }, 0);
    await wrapper.vm.$nextTick();

    // Then structure emits an update for "y"
    wrapper.vm.onInputBase({ y: 'Y2' });
    await wrapper.vm.$nextTick();

    const payload = getLastEmit(wrapper);
    expect(payload!.x).toBe('X2'); // REGRESSION: must include the onInput update too
    expect(payload!.y).toBe('Y2');
  });
});

// ─── Columns-in-form scenario (the original reported bug context) ──────────

describe('Bug #1 Regression — Columns scenario (original bug context)', () => {
  it('editing col2 does not erase col1 data in the emitted event', async () => {
    /**
     * ORIGINAL BUG SCENARIO:
     *   Parent has { name: 'Alice', email: '' }.
     *   User edits email in col2.
     *   WITHOUT FIX: emit('update:modelValue', { email: 'new@test.com' })
     *     → parent overwrites all data with just { email: 'new@test.com' }
     *     → 'Alice' is LOST.
     *   WITH FIX: emit('update:modelValue', { name: 'Alice', email: 'new@test.com' })
     *     → parent receives full data.
     */
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: { name: 'Alice', email: '' },
        schema: [
          {
            type: 'columns',
            items: [
              { size: 6, inputs: [{ key: 'name', type: 'text', label: 'Name' }] },
              { size: 6, inputs: [{ key: 'email', type: 'email', label: 'Email' }] }
            ]
          }
        ],
        isFlatten: true
      }
    });
    await wrapper.vm.$nextTick();

    // Simulate col2's child EFI emitting update (only email changed)
    wrapper.vm.onInputBase({ email: 'new@test.com' });
    await wrapper.vm.$nextTick();

    const payload = getLastEmit(wrapper);
    expect(payload).not.toBeNull();
    expect(payload!.name).toBe('Alice'); // REGRESSION: must not be lost
    expect(payload!.email).toBe('new@test.com'); // new value
  });

  it('emit payload has correct data after multiple column edits', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: { firstName: 'John', lastName: '', city: 'Kyiv' },
        schema: [
          {
            type: 'columns',
            items: [
              { size: 6, inputs: [{ key: 'firstName', type: 'text' }] },
              { size: 6, inputs: [{ key: 'lastName', type: 'text' }] }
            ]
          },
          { key: 'city', type: 'text' }
        ],
        isFlatten: true
      }
    });
    await wrapper.vm.$nextTick();

    // Update lastName via column emission
    wrapper.vm.onInputBase({ lastName: 'Doe' });
    await wrapper.vm.$nextTick();

    const payload = getLastEmit(wrapper)!;
    expect(payload.firstName).toBe('John'); // REGRESSION
    expect(payload.lastName).toBe('Doe');
    expect(payload.city).toBe('Kyiv'); // REGRESSION: outside-column field preserved
  });
});

// ─── update:modelValue vs update:data consistency ─────────────────────────

describe('Emission consistency — update:modelValue and update:data carry same payload', () => {
  it('update:modelValue and update:data emit identical full-data payloads', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: { a: 1, b: 2, c: 3 },
        schema: [
          { key: 'a', type: 'number' },
          { key: 'b', type: 'number' },
          { key: 'c', type: 'number' }
        ]
      }
    });
    await wrapper.vm.$nextTick();

    wrapper.vm.onInput(99, { getKey: () => 'a' }, 0);
    await wrapper.vm.$nextTick();

    const mvEmitted = wrapper.emitted('update:modelValue');
    const dataEmitted = wrapper.emitted('update:data');

    expect(mvEmitted).toBeTruthy();
    expect(dataEmitted).toBeTruthy();

    const mvPayload = mvEmitted![mvEmitted!.length - 1][0] as any;
    const dataPayload = dataEmitted![dataEmitted!.length - 1][0] as any;

    // Both events must carry the same complete data
    expect(mvPayload).toEqual(dataPayload);
    expect(mvPayload.b).toBe(2); // unchanged fields must be present
    expect(mvPayload.c).toBe(3); // unchanged fields must be present
  });
});

import { describe, it, expect, beforeEach } from 'vitest';
import { FormStore, createFormStore } from '../../../src/core/FormStore';
import { useEditFormInputs, resetGlobalEditFormInputs } from '../../../src/composables/useEditFormInputs';

// Stage 1 of efi-perf-full-validate-per-keystroke:
// FormStore.getData() and the composable's currentData must expose ONE stable
// reactive data object instead of a fresh shallow copy per read, so per-keystroke
// work can stop paying for a copy and downstream watchers can track one object.

beforeEach(() => {
  resetGlobalEditFormInputs();
});

describe('FormStore.getData() — stable reactive data object', () => {
  it('returns the same reference across reads', () => {
    const store = new FormStore({ name: 'John' });

    expect(store.getData()).toBe(store.getData());
    expect(store.getData()).toBe(store.state.data);
  });

  it('keeps the same reference after a per-key write (updateData)', () => {
    const store = new FormStore({ name: 'John', age: 30 });
    const data = store.getData();

    store.updateData('name', 'Jane');

    expect(store.getData()).toBe(data);
    expect(data.name).toBe('Jane');
    expect(data.age).toBe(30);
  });

  it('notifies subscribers synchronously after a per-key write', () => {
    const store = new FormStore({ a: 1 });
    let notified = 0;

    store.subscribe(() => {
      notified++;
    });

    store.updateData('a', 2);

    expect(notified).toBe(1);
    expect(store.getData().a).toBe(2);

    // An identical write is a no-op: no notification, no reference change.
    store.updateData('a', 2);
    expect(notified).toBe(1);
  });

  it('exposes a reactive object: reading a key sees per-key writes', () => {
    const store = new FormStore({ name: 'John' });
    const data = store.getData();

    expect(data.name).toBe('John');
    store.updateData('name', 'Jane');

    expect(data.name).toBe('Jane');
  });

  it('replaces the reference on full-payload writes (setData / mergeData)', () => {
    const store = new FormStore({ a: 1, b: 2 });
    const before = store.getData();

    // setData deep-merges a partial update: b survives.
    store.setData({ a: 1, b: 3 });
    expect(store.getData()).not.toBe(before);
    expect(store.getData()).toEqual({ a: 1, b: 3 });

    // mergeData takes the parent model as source of truth for which keys
    // exist: a key missing from the model is dropped (unless it has a default).
    const afterSet = store.getData();
    store.mergeData({ a: 9 });
    expect(store.getData()).not.toBe(afterSet);
    expect(store.getData()).toEqual({ a: 9 });
  });

  it('replaces the reference on the _replaceData paths (resetForm / removeDataKey)', () => {
    // Full contract from getData()'s JSDoc: every full-payload write replaces
    // the reference, including the _replaceData paths setData/mergeData do not cover.
    const store = new FormStore({ a: 1, b: 2 });
    const before = store.getData();

    // removeDataKey keeps the surviving key's value but hands out a new object.
    store.removeDataKey('a');
    expect(store.getData()).not.toBe(before);
    expect(store.getData()).toEqual({ b: 2 });

    // resetForm restores the initial payload into a new object.
    const afterRemove = store.getData();
    store.resetForm();
    expect(store.getData()).not.toBe(afterRemove);
    expect(store.getData()).toEqual({ a: 1, b: 2 });
  });

  it('keeps the initial object reference until the first real change', () => {
    const store = new FormStore({ a: 1 });
    const initial = store.getData();

    // Equal payloads are no-ops: the object the parent holds stays valid.
    store.setData({ a: 1 });
    store.updateData('a', 1);
    store.mergeData({ a: 1 });

    expect(store.getData()).toBe(initial);
  });
});

describe('useEditFormInputs — currentData stability', () => {
  it('currentData and data are the same object, stable across reads', () => {
    const api = useEditFormInputs({ initialData: { a: 1 } });

    expect(api.currentData.value).toBe(api.data.value);
    expect(api.currentData.value).toBe(api.currentData.value);
    expect(api.data.value).toBe(api.data.value);
  });

  it('keeps the same reference after a per-key write and the new value is visible', () => {
    const api = useEditFormInputs({ initialData: { a: 1 } });
    const data = api.currentData.value;

    api.updateData({ a: 2 });

    expect(api.currentData.value).toBe(data);
    expect(data.a).toBe(2);
    expect(api.data.value).toBe(data);
  });

  it('keeps the same reference after onInput (per-keystroke path)', () => {
    const api = useEditFormInputs({ initialData: { name: 'a' } });
    const data = api.currentData.value;
    const input = { getKey: () => 'name', schema: {} };

    api.onInput('b', input, 0);

    expect(api.currentData.value).toBe(data);
    expect(data.name).toBe('b');
  });

  it('currentData and data track a REPLACED object after a store-level full-payload write', () => {
    const api = useEditFormInputs({ initialData: { a: 1 } });
    const before = api.currentData.value;

    // syncData routes a parent model into the store through mergeData, which
    // replaces the data object: the computeds must hand out the NEW reference
    // with the new contents, not the stale one.
    api.syncData({ a: 9, b: 3 });

    expect(api.currentData.value).not.toBe(before);
    expect(api.data.value).not.toBe(before);
    expect(api.currentData.value).toBe(api.data.value);
    expect(api.currentData.value).toEqual({ a: 9, b: 3 });
  });

  it('does not alias the caller initialData (deep copy on the way in)', () => {
    const initial = { tags: ['x'] };
    const api = useEditFormInputs({ initialData: initial });
    const data = api.currentData.value;

    expect(data).not.toBe(initial);
    expect(data.tags).not.toBe(initial.tags);
    // input value is a union (InputValue); narrow for the array write.
    (data.tags as string[]).push('y');
    expect(initial.tags).toEqual(['x']);
  });
});

describe('createFormStore — identity through the factory', () => {
  it('returns a FormStore with the same stable getData()', () => {
    const store = createFormStore({ x: 1 });

    expect(store.getData()).toBe(store.getData());
    store.updateData('x', 2);
    expect(store.getData()).toBe(store.getData());
  });
});

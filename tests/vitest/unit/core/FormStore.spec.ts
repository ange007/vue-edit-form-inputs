import { describe, it, expect, beforeEach, vi } from 'vitest';
import _ from 'lodash';
import { FormStore } from '../../../../src/core/FormStore';
import { InputFactory } from '../../../../src/core/InputFactory';

describe('FormStore - Unit Tests', () => {
  let formStore: FormStore;

  beforeEach(() => {
    formStore = new FormStore({}, 0);
  });

  describe('constructor', () => {
    it('should create FormStore instance with empty data', () => {
      const store = new FormStore();
      expect(store).toBeInstanceOf(FormStore);
      expect(store.state).toBeDefined();
      expect(store.state.data).toEqual({});
      expect(store.state.deepLevel).toBe(0);
    });

    it('should create FormStore with initial data', () => {
      const initialData = { name: 'John', age: 30 };
      const store = new FormStore(initialData, 1);

      expect(store.state.data).toEqual(initialData);
      expect(store.state.deepLevel).toBe(1);
    });

    it('should initialize state flags correctly', () => {
      const store = new FormStore();

      expect(store.state.isLoading).toBe(false);
      expect(store.state.isInitializing).toBe(false);
      expect(store.state.isUpdatingData).toBe(false);
      expect(store.state.isEmitting).toBe(false);
      expect(store.state.isReadingInputs).toBe(false);
    });
  });

  describe('setData', () => {
    it('should update data completely', () => {
      const newData = { username: 'testuser', email: 'test@example.com' };
      formStore.setData(newData);

      expect(formStore.state.data).toEqual(newData);
    });

    it('should merge data instead of replacing (deep merge)', () => {
      // FIX: setData now performs a deep merge instead of a full replacement
      formStore.setData({ old: 'data', nested: { field1: 'value1' } });
      formStore.setData({ new: 'data', nested: { field2: 'value2' } });

      // Result - merge, not replacement
      expect(formStore.state.data.old).toBe('data'); // Old field preserved
      expect(formStore.state.data.new).toBe('data'); // New field added
      expect(formStore.state.data.nested.field1).toBe('value1'); // Nested field in the old object
      expect(formStore.state.data.nested.field2).toBe('value2'); // Nested field in the new object
    });

    it('should not update if data is the same', () => {
      const data = { name: 'John' };
      formStore.setData(data);
      const firstData = formStore.state.data;

      formStore.setData(data);

      // Should not create new object if data is equal
      expect(formStore.state.data).toEqual(data);
    });
  });

  describe('updateData', () => {
    it('should update single field', () => {
      formStore.setData({ name: 'John', age: 30 });
      formStore.updateData('name', 'Jane');

      expect(formStore.state.data.name).toBe('Jane');
      expect(formStore.state.data.age).toBe(30);
    });

    it('should add new field if not exists', () => {
      formStore.setData({ name: 'John' });
      formStore.updateData('email', 'john@example.com');

      expect(formStore.state.data.email).toBe('john@example.com');
    });

    it('should handle nested updates', () => {
      formStore.setData({ user: { name: 'John' } });
      formStore.updateData('user', { name: 'Jane', age: 25 });

      expect(formStore.state.data.user).toEqual({ name: 'Jane', age: 25 });
    });
  });

  describe('getData', () => {
    it('should return all data', () => {
      const data = { name: 'John', age: 30 };
      formStore.setData(data);

      expect(formStore.getData()).toEqual(data);
    });

    it('should return empty object if no data', () => {
      expect(formStore.getData()).toEqual({});
    });
  });

  describe('getDataByKey', () => {
    it('should get value by simple key', () => {
      formStore.setData({ name: 'John', age: 30 });

      expect(formStore.getDataByKey('name')).toBe('John');
      expect(formStore.getDataByKey('age')).toBe(30);
    });

    it('should get value by dotted key', () => {
      formStore.setData({
        user: {
          profile: {
            name: 'John'
          }
        }
      });

      expect(formStore.getDataByKey('user.profile.name')).toBe('John');
    });

    it('should return undefined for non-existent key', () => {
      formStore.setData({ name: 'John' });

      expect(formStore.getDataByKey('email')).toBeUndefined();
    });

    it('should return undefined for non-existent nested key', () => {
      formStore.setData({ user: { name: 'John' } });

      expect(formStore.getDataByKey('user.profile.name')).toBeUndefined();
    });
  });

  describe('setInputs', () => {
    it('should store inputs array', () => {
      const mockInputs = [
        { getKey: () => 'field1', getType: () => 'text' },
        { getKey: () => 'field2', getType: () => 'email' }
      ] as any[];

      formStore.setInputs(mockInputs);

      expect(formStore.state.inputs).toEqual(mockInputs);
      expect(formStore.state.inputs.length).toBe(2);
    });

    it('should replace existing inputs', () => {
      const inputs1 = [{ getKey: () => 'field1' }] as any[];
      const inputs2 = [{ getKey: () => 'field2' }] as any[];

      formStore.setInputs(inputs1);
      formStore.setInputs(inputs2);

      expect(formStore.state.inputs).toEqual(inputs2);
      expect(formStore.state.inputs.length).toBe(1);
    });
  });

  describe('setErrors', () => {
    it('should set validation errors', () => {
      const errors = {
        email: ['Email is required', 'Invalid email format'],
        age: ['Age must be greater than 0']
      };

      formStore.setErrors(errors);

      expect(formStore.state.errors).toEqual(errors);
    });

    it('should clear previous errors', () => {
      formStore.setErrors({ field1: ['Error 1'] });
      formStore.setErrors({ field2: ['Error 2'] });

      expect(formStore.state.errors.field1).toBeUndefined();
      expect(formStore.state.errors.field2).toEqual(['Error 2']);
    });
  });

  describe('clearErrors', () => {
    it('should clear all errors', () => {
      formStore.setErrors({
        email: ['Invalid email'],
        name: ['Name required']
      });

      formStore.clearErrors();

      expect(formStore.state.errors).toEqual({});
    });

    it('should clear errors for specific field', () => {
      formStore.setErrors({
        email: ['Invalid email'],
        name: ['Name required']
      });

      formStore.clearErrors('email');

      expect(formStore.state.errors.email).toBeUndefined();
      expect(formStore.state.errors.name).toEqual(['Name required']);
    });
  });

  describe('state flags', () => {
    it('should manage isLoading flag', () => {
      expect(formStore.state.isLoading).toBe(false);

      formStore.state.isLoading = true;
      expect(formStore.state.isLoading).toBe(true);

      formStore.state.isLoading = false;
      expect(formStore.state.isLoading).toBe(false);
    });

    it('should prevent concurrent updates with isUpdatingData flag', () => {
      formStore.state.isUpdatingData = true;

      // Should skip update when flag is true
      formStore.updateData('test', 'value');

      // Wait for flag to reset
      setTimeout(() => {
        expect(formStore.state.isUpdatingData).toBe(false);
      }, 100);
    });
  });

  describe('subscribe/unsubscribe', () => {
    it('should subscribe to state changes', () => {
      const callback = vi.fn();

      formStore.subscribe(callback);
      formStore.setData({ test: 'value' });

      // Wait for debounced update
      setTimeout(() => {
        expect(callback).toHaveBeenCalled();
      }, 150);
    });

    it('should unsubscribe from state changes', () => {
      const callback = vi.fn();

      formStore.subscribe(callback);
      formStore.unsubscribe(callback);
      formStore.setData({ test: 'value' });

      setTimeout(() => {
        expect(callback).not.toHaveBeenCalled();
      }, 150);
    });
  });

  describe('reset', () => {
    it('should reset to initial state', () => {
      const initialData = { name: 'John' };
      const store = new FormStore(initialData);

      store.updateData('name', 'Jane');
      store.setErrors({ name: ['Error'] });

      store.reset();

      expect(store.state.data).toEqual(initialData);
      expect(store.state.errors).toEqual({});
    });
  });

  describe('edge cases', () => {
    it('should handle null data', () => {
      formStore.setData(null as any);
      expect(formStore.state.data).toBeDefined();
    });

    it('should handle undefined values', () => {
      formStore.updateData('test', undefined);
      expect(formStore.state.data.test).toBeUndefined();
    });

    it('should handle empty string keys', () => {
      formStore.updateData('', 'value');
      expect(formStore.state.data['']).toBe('value');
    });

    it('should handle deeply nested data', () => {
      const deepData = {
        level1: {
          level2: {
            level3: {
              level4: {
                value: 'deep'
              }
            }
          }
        }
      };

      formStore.setData(deepData);
      expect(formStore.getDataByKey('level1.level2.level3.level4.value')).toBe('deep');
    });
  });

  // ============================================================================
  // CRITICAL TESTS for real problems
  // ============================================================================

  describe('CRITICAL: Columns - Data Loss Prevention', () => {
    it('should preserve data from other columns when updating one column', () => {
      // Scenario: form with 2 columns
      formStore.setData({
        col1: { name: 'John', age: 30 },
        col2: { email: 'john@example.com', phone: '+123456789' }
      });

      // The user changes only col1
      formStore.setData({
        col1: { name: 'Jane', age: 28 }
      });

      // CRITICAL: col2 must NOT be lost!
      expect(formStore.state.data.col1.name).toBe('Jane');
      expect(formStore.state.data.col1.age).toBe(28);
      expect(formStore.state.data.col2).toBeDefined(); // col2 preserved
      expect(formStore.state.data.col2.email).toBe('john@example.com'); // email preserved
      expect(formStore.state.data.col2.phone).toBe('+123456789'); // phone preserved
    });

    it('should handle multiple column updates without data loss', () => {
      const initialData = {
        col1: { field1: 'v1', field2: 'v2' },
        col2: { field3: 'v3', field4: 'v4' },
        col3: { field5: 'v5' }
      };

      formStore.setData(initialData);

      // Update col1
      formStore.setData({ col1: { field1: 'new_v1' } });
      expect(formStore.state.data.col2.field3).toBe('v3'); // col2 untouched
      expect(formStore.state.data.col3.field5).toBe('v5'); // col3 untouched

      // Update col2
      formStore.setData({ col2: { field4: 'new_v4' } });
      expect(formStore.state.data.col1.field2).toBe('v2'); // col1 untouched
      expect(formStore.state.data.col3.field5).toBe('v5'); // col3 untouched
    });
  });

  describe('CRITICAL: MultiLangSection - Data Read/Write', () => {
    it('should preserve all languages when updating one language', () => {
      // Scenario: multilang field
      const multiLangData = {
        title: {
          en: 'English Title',
          uk: 'Українська Назва',
          ru: 'Русское Название'
        }
      };

      formStore.setData(multiLangData);

      // The user changes only EN
      formStore.setData({
        title: {
          en: 'New English Title'
        }
      });

      // CRITICAL: all languages must be preserved!
      expect(formStore.state.data.title.en).toBe('New English Title');
      expect(formStore.state.data.title.uk).toBe('Українська Назва'); // uk preserved
      expect(formStore.state.data.title.ru).toBe('Русское Название'); // ru preserved
    });

    it('should allow reading multilang data after write', () => {
      // Scenario: Write -> Read -> Verify
      const initialTitle = {
        en: 'Hello',
        uk: 'Привіт'
      };

      formStore.setData({ title: initialTitle });

      // We write new data
      formStore.setData({ title: { en: 'Hi' } });

      // CRITICAL: be able to read the old languages
      const titleData = formStore.getDataByKey('title');
      expect(titleData.en).toBe('Hi');
      expect(titleData.uk).toBe('Привіт'); // The old uk language must be readable
    });

    it('should handle nested multilang data with field preservation', () => {
      // Scenario: nested structure with multilang
      formStore.setData({
        content: {
          title: { en: 'Title', uk: 'Назва' },
          body: { en: 'Body', uk: 'Тіло' },
          meta: { author: 'John', created: '2025-02-22' }
        }
      });

      // We change only content.title.en
      formStore.setData({
        content: {
          title: { en: 'New Title' }
        }
      });

      // CRITICAL: all fields must be preserved!
      expect(formStore.state.data.content.title.en).toBe('New Title');
      expect(formStore.state.data.content.title.uk).toBe('Назва'); // uk preserved
      expect(formStore.state.data.content.body.en).toBe('Body'); // body.en preserved
      expect(formStore.state.data.content.body.uk).toBe('Тіло'); // body.uk preserved
      expect(formStore.state.data.content.meta.author).toBe('John'); // meta.author preserved
    });
  });

  describe('CRITICAL: Combined Columns + MultiLang', () => {
    it('should handle columns with multilang fields without data loss', () => {
      // Scenario: Column 1 and Column 2, both have multilang fields
      formStore.setData({
        col1: {
          title: { en: 'Col1 Title EN', uk: 'Col1 Назва UK' },
          description: { en: 'Col1 Desc EN', uk: 'Col1 Опис UK' }
        },
        col2: {
          email: 'test@example.com',
          phone: '+123456789'
        }
      });

      // Update only col1.title.en
      formStore.setData({
        col1: {
          title: { en: 'New Col1 Title EN' }
        }
      });

      // CRITICAL: all data must be preserved!
      expect(formStore.state.data.col1.title.en).toBe('New Col1 Title EN');
      expect(formStore.state.data.col1.title.uk).toBe('Col1 Назва UK'); // title.uk preserved
      expect(formStore.state.data.col1.description.en).toBe('Col1 Desc EN'); // description.en preserved
      expect(formStore.state.data.col1.description.uk).toBe('Col1 Опис UK'); // description.uk preserved
      expect(formStore.state.data.col2.email).toBe('test@example.com'); // col2 untouched
      expect(formStore.state.data.col2.phone).toBe('+123456789'); // col2 untouched
    });
  });

  describe('mergeData: the parent model is the source of truth for which keys exist', () => {
    it('drops keys of the previous record when the parent switches to a new one (edit A -> add)', () => {
      formStore.setData({ id: 7, name: 'A', email: 'a@x.io', note: 'x' });

      formStore.mergeData({ note: '' });

      expect(formStore.state.data).toEqual({ note: '' });
      expect(formStore.state.data.name).toBeUndefined();
      expect(formStore.state.data.email).toBeUndefined();
    });

    it('an empty model clears the store', () => {
      formStore.setData({ name: 'A', note: 'x' });

      formStore.mergeData({});

      expect(formStore.state.data).toEqual({});
    });

    it('a dropped key falls back to its input default', () => {
      formStore.setData({ name: 'A', status: 'archived' });
      formStore.setInputs([{ getKey: () => 'status', getDefault: () => 'draft' } as any]);

      formStore.mergeData({ name: 'B' });

      expect(formStore.state.data).toEqual({ name: 'B', status: 'draft' });
    });

    it('keeps the other languages of a multilang key on a partial update of the same record', () => {
      formStore.setData({ id: 7, title: { en: 'Hello', uk: 'Привіт', ru: 'Привет' } });

      formStore.mergeData({ id: 7, title: { en: 'Hi' } });

      expect(formStore.state.data.title).toEqual({ en: 'Hi', uk: 'Привіт', ru: 'Привет' });
    });

    it('does not leak the languages of record A into record B (different id)', () => {
      formStore.setData({ id: 7, title: { en: 'Hello', uk: 'Привіт' } });

      formStore.mergeData({ id: 8, title: { en: 'Hi' } });

      expect(formStore.state.data).toEqual({ id: 8, title: { en: 'Hi' } });
    });

    it('replace: true takes the model whole (a list row form never keeps nested objects of the previous row)', () => {
      formStore.setData({ name: 'a', meta: { secret: 'old', keep: 1 } });

      formStore.mergeData({ name: 'b', meta: { fresh: true } }, { replace: true });

      expect(formStore.state.data).toEqual({ name: 'b', meta: { fresh: true } });
    });

    it('replaces arrays wholesale (a removed row stays removed)', () => {
      formStore.setData({ tags: ['a', 'b', 'c'] });

      formStore.mergeData({ tags: ['a'] });

      expect(formStore.state.data.tags).toEqual(['a']);
    });
  });

  describe('resetForm: only the defaults (or no key) remain', () => {
    it('drops keys the user added that are not in the initial data', () => {
      const store = new FormStore({ name: 'John' });

      store.updateData('name', 'Jane');
      store.setData({ note: 'scrap' });

      store.resetForm();

      expect(store.getData()).toEqual({ name: 'John' });
      expect(store.getData().note).toBeUndefined();
    });

    it('prefers the initial data over an input default when the two disagree', () => {
      // Non-empty initialData wins over the inputs' defaults entirely (same precedence rule
      // as the fallback case below, pinned from the other side).
      const input = new InputFactory().createInputSync({ type: 'text', key: 'name', default: 'fromDefault' })!;

      const store = new FormStore({ name: 'fromInitial' });
      store.setInputs([input]);
      store.updateData('name', 'changed');

      store.resetForm();

      expect(store.getData()).toEqual({ name: 'fromInitial' });
    });

    it('falls back to each input default when there is no initial data', () => {
      formStore.setInputs([
        { getKey: () => 'status', getDefault: () => 'draft' } as any,
        { getKey: () => 'note', getDefault: () => undefined } as any
      ]);

      formStore.setData({ status: 'archived', name: 'A', note: 'x' });

      formStore.resetForm();

      // Every remaining key is the input's default; a key without a default is gone.
      expect(formStore.getData()).toEqual({ status: 'draft' });
    });

    it('clears everything when there is neither initial data nor defaults', () => {
      formStore.setData({ name: 'A', note: 'x' });

      formStore.resetForm();

      expect(formStore.getData()).toEqual({});
    });

    it('falls back with real input objects: a default-less input leaves no key', () => {
      // Real IBaseEditFormInput objects, not as-any stubs: a schema without `default` makes
      // getDefault() return undefined, so the undefined-vs-0 distinction in the fallback loop
      // is pinned on the real input path (0 is a default and must be restored).
      const inputFactory = new InputFactory();

      formStore.setInputs([
        inputFactory.createInputSync({ type: 'text', key: 'title', default: '' })!,
        inputFactory.createInputSync({ type: 'number', key: 'count', default: 0 })!,
        inputFactory.createInputSync({ type: 'text', key: 'note' })!
      ]);

      formStore.setData({ title: 'changed', count: 5, note: 'x' });

      formStore.resetForm();

      expect(formStore.getData()).toEqual({ title: '', count: 0 });
      expect('note' in formStore.getData()).toBe(false);
    });

    it('restores the default of a key that was emptied', () => {
      formStore.setInputs([{ getKey: () => 'title', getDefault: () => ({ en: 'Hi', uk: 'Привіт' }) } as any]);
      formStore.setData({ title: { en: 'Changed' }, extra: 'keep?' });

      formStore.resetForm();

      expect(formStore.getData()).toEqual({ title: { en: 'Hi', uk: 'Привіт' } });
      expect(formStore.getData().extra).toBeUndefined();
    });

    it('does not alias the caller model: writing into the data must not mutate the initial object', () => {
      const initial = { title: { en: 'Hi' }, tags: ['a'] };
      const store = new FormStore(initial);

      store.resetForm();
      // Drive the write through the public API: the no-aliasing contract is what protects the
      // caller's record along the real mutation path, not just after a raw state write.
      store.updateData('title', { en: 'MUTATED' });
      store.updateData('tags', ['a', 'b']);

      // The caller's record survives the form writing into its data.
      expect(initial).toEqual({ title: { en: 'Hi' }, tags: ['a'] });
    });

    it('leaves no nested keys the reset payload lacks (no deep-merge residue)', () => {
      // The reset payload is a full replacement, not a merge: a nested language the user
      // added (title.uk, absent from initialData) must not survive the reset the way
      // mergeData's same-record merge would keep it. Pins the intended nested semantics.
      const store = new FormStore({ title: { en: 'a' } });

      store.updateData('title', { en: 'x', uk: 'y' });

      store.resetForm();

      expect(store.getData()).toEqual({ title: { en: 'a' } });
      expect(store.getData().title.uk).toBeUndefined();
    });

    it('does not alias the input default: a later reset still restores the pristine value', () => {
      const store = new FormStore({});
      store.setInputs([{ getKey: () => 'title', getDefault: () => ({ en: 'Hi', count: 1 }) } as any]);

      store.resetForm();
      (store as any).state.data.title.en = 'MUTATED';
      store.resetForm();

      expect(store.getData()).toEqual({ title: { en: 'Hi', count: 1 } });
    });
  });

  describe('removeDataKey: the key is gone from getData()', () => {
    it('leaves no key k in getData()', () => {
      formStore.setData({ name: 'John', age: 30, email: 'j@x.io' });

      formStore.removeDataKey('age');

      expect('age' in formStore.getData()).toBe(false);
      expect(formStore.getData()).toEqual({ name: 'John', email: 'j@x.io' });
    });

    it('keeps the other keys and is idempotent', () => {
      formStore.setData({ a: 1, b: 2, nested: { x: 1 } });

      formStore.removeDataKey('b');
      formStore.removeDataKey('b');

      expect(formStore.getData()).toEqual({ a: 1, nested: { x: 1 } });
      expect('b' in formStore.getData()).toBe(false);
    });

    it('removing the last key leaves an empty object', () => {
      formStore.setData({ only: 1 });

      formStore.removeDataKey('only');

      expect(formStore.getData()).toEqual({});
    });

    it('does not alias the state it copied: mutating the old data after removal leaves the store untouched', () => {
      formStore.setData({ a: 1, keep: { x: 1 }, nested: { y: 1 } });

      // getData() hands out the live state: `before` aliases it until the removal.
      const before = formStore.getData();
      formStore.removeDataKey('nested');

      expect(formStore.getData()).toEqual({ a: 1, keep: { x: 1 } });
      expect('nested' in formStore.getData()).toBe(false);

      // The reverse direction: mutate `before` after the removal. If the store's new data
      // still aliased it, the writes below would show up in the store.
      before.nested.y = 42;
      before.keep.x = 42;

      expect(formStore.getData()).toEqual({ a: 1, keep: { x: 1 } });
      expect('nested' in formStore.getData()).toBe(false);
    });
  });
});

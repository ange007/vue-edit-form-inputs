/**
 * Regression: tags removal via updateData (per-key, not _.merge).
 *
 * Bug: updateData wrapper used formStore.setData() which deep-merges via _.merge.
 * For arrays, _.merge merges by index — never removes elements.
 * Result: removing tag emitted shrunk array but final state kept old tag.
 *
 * Fix: updateData iterates keys and uses formStore.updateData(key, value)
 * (direct assignment), so array replacement works.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { useEditFormInputs, resetGlobalEditFormInputs } from '../../../../src/composables/useEditFormInputs';

beforeEach(() => {
  resetGlobalEditFormInputs();
});

describe('updateData — array shrink regression', () => {
  it('removes tag from array', () => {
    const api = useEditFormInputs({
      initialData: { tags: ['vue', 'react', 'angular'] },
      initialSchema: []
    });
    api.updateData({ tags: ['vue', 'angular'] });
    expect(api.data.value.tags).toEqual(['vue', 'angular']);
  });

  it('clears array entirely', () => {
    const api = useEditFormInputs({
      initialData: { tags: ['a', 'b', 'c'] },
      initialSchema: []
    });
    api.updateData({ tags: [] });
    expect(api.data.value.tags).toEqual([]);
  });

  it('replaces array with single different element', () => {
    const api = useEditFormInputs({
      initialData: { items: [{ _key: 'a' }, { _key: 'b' }] },
      initialSchema: []
    });
    api.updateData({ items: [{ _key: 'c' }] });
    expect(api.data.value.items).toEqual([{ _key: 'c' }]);
  });

  it('preserves sibling fields when only array key updated', () => {
    const api = useEditFormInputs({
      initialData: { name: 'X', tags: ['a', 'b'], active: true },
      initialSchema: []
    });
    api.updateData({ tags: ['a'] });
    expect(api.data.value).toMatchObject({ name: 'X', tags: ['a'], active: true });
  });
});

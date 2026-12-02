// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount, VueWrapper } from '@vue/test-utils';
import { INPUT_TYPES } from '../../../../src/components/inputs';
import KitchenSink from '../../../../examples/playground/pages/KitchenSink.vue';

// EditFormInputs renders its fields on an async pass (the `inputs` composable
// populates after a tick), so every assertion awaits $nextTick first.
async function settle(wrapper: VueWrapper) {
  await wrapper.vm.$nextTick();
}

// EditFormInputs stamps each field wrapper with data-input-type = input.getType()
// (the raw INPUT_TYPES key). EditFormInputs.vue is outside this task's FILES,
// so the spec reads the attribute the component actually renders.
function typeNodes(wrapper: VueWrapper) {
  return wrapper.findAll(`[data-input-type]`);
}

describe('KitchenSink — every input type of the registry (native adapter)', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('mounts without console errors', async () => {
    const wrapper = mount(KitchenSink);
    await settle(wrapper);
    expect(wrapper.vm).toBeDefined();
    expect(console.error).not.toHaveBeenCalled();
  });

  it('renders one field per INPUT_TYPES key under the native adapter', async () => {
    const wrapper = mount(KitchenSink);
    await settle(wrapper);
    const keys = Object.keys(INPUT_TYPES);
    const nodes = typeNodes(wrapper);
    const renderedTypes = new Set(nodes.map((n: any) => n.attributes('data-input-type')));
    for (const key of keys) {
      expect(renderedTypes.has(key), `missing native field for type "${key}"`).toBe(true);
    }
    expect(console.error).not.toHaveBeenCalled();
  });
});

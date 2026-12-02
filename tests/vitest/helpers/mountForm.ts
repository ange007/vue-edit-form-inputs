import { mount } from '@vue/test-utils';
import { afterEach } from 'vitest';
import EditFormInputs from '../../../src/components/EditFormInputs.vue';

let mounted: any[] = [];

afterEach(() => {
  mounted.forEach(w => w.unmount());
  mounted = [];
});

/** Settle: initialize() is async and the nested forms are async components. */
export async function settle(wrapper: any) {
  for (let i = 0; i < 5; i++) {
    await wrapper.vm.$nextTick();
    await new Promise(r => setTimeout(r, 10));
  }
}

/** Mount the whole form on a schema (and a model), wait until it rendered, unmount after the test. */
export async function mountForm(
  schema: any[],
  props: Record<string, any> = {},
  slots?: Record<string, any>,
  global?: Record<string, any>
) {
  const wrapper: any = mount(EditFormInputs as any, {
    props: { schema, modelValue: {}, ...props },
    slots,
    global,
    attachTo: document.body
  });

  mounted.push(wrapper);
  await settle(wrapper);

  return wrapper;
}

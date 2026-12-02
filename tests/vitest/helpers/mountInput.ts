import { mount, type MountingOptions } from '@vue/test-utils';

export function mountInput(component: any, props: Record<string, any> = {}, opts: MountingOptions<any> = {}) {
  return mount(component, {
    props: { adapter: 'native', modelValue: null, ...props },
    ...opts
  });
}

export function expectEmit(wrapper: any, event: string, value: any) {
  const emitted = wrapper.emitted(event);
  expect(emitted).toBeTruthy();
  expect(emitted![0][0]).toEqual(value);
}

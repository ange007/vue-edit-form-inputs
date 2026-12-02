import { defineComponent, h } from 'vue';
import type { UIAdapter, FormGroupProps } from '../base/UIAdapter';

// Simplified Tailwind adapter for Vue3 - uses native HTML with Tailwind classes
export function createTailwind3Adapter(): UIAdapter {
  return {
    name: 'tailwind3',
    vueVersion: 3,
    components: {
      formGroup: defineComponent({
        name: 'TailwindFormGroup',
        props: ['label', 'description', 'for'],
        render() {
          const props = this.$props as FormGroupProps;

          return h('div', { class: 'mb-4' }, [
            props.label
              ? h(
                  'label',
                  { for: props.for, class: 'block text-sm font-medium text-gray-700 mb-1' },
                  props.label as any
                )
              : null,
            this.$slots.default?.(),
            props.description ? h('p', { class: 'mt-1 text-sm text-gray-500' }, props.description as any) : null
          ]);
        }
      }),
      text: 'input',
      email: 'input',
      password: 'input',
      number: 'input',
      textarea: 'textarea',
      select: 'select',
      checkbox: 'input',
      button: 'button'
    },
    wrapFormGroup(slot, props: FormGroupProps) {
      return h('div', { class: 'mb-4' }, [
        props.label
          ? h('label', { for: props.for, class: 'block text-sm font-medium text-gray-700 mb-1' }, props.label as any)
          : null,
        slot(),
        props.description ? h('p', { class: 'mt-1 text-sm text-gray-500' }, props.description as any) : null
      ]);
    }
  };
}

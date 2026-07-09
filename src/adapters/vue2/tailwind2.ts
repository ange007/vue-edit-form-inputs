import { defineComponent, h } from 'vue-demi';
import type { UIAdapter, FormGroupProps } from '../base/UIAdapter';

// Simplified Tailwind adapter for Vue2 - uses native HTML with Tailwind classes
export function createTailwind2Adapter(): UIAdapter {
  return {
    name: 'tailwind2',
    vueVersion: 2,
    components: {
      formGroup: defineComponent({
        name: 'TailwindFormGroup',
        props: ['label', 'description', 'for'],
        render(h) {
          return h('div', { class: 'mb-4' }, [
            this.label ? h('label', { attrs: { for: this.for }, class: 'block text-sm font-medium text-gray-700 mb-1' }, this.label) : null,
            this.$slots.default,
            this.description ? h('p', { class: 'mt-1 text-sm text-gray-500' }, this.description) : null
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
        props.label ? h('label', { for: props.for, class: 'block text-sm font-medium text-gray-700 mb-1' }, props.label as any) : null,
        slot(),
        props.description ? h('p', { class: 'mt-1 text-sm text-gray-500' }, props.description as any) : null
      ]);
    }
  };
}

import { h } from 'vue-demi';
import type { UIAdapter, FormGroupProps } from '../base/UIAdapter';

// Wrap old vuetify adapter to new UIAdapter format
export function createVuetify2Adapter(): UIAdapter {
  return {
    name: 'vuetify2',
    vueVersion: 2,
    components: {
      formGroup: 'v-col',
      text: 'v-text-field',
      email: 'v-text-field',
      password: 'v-text-field',
      number: 'v-text-field',
      textarea: 'v-textarea',
      select: 'v-select',
      checkbox: 'v-checkbox',
      radio: 'v-radio',
      radioGroup: 'v-radio-group',
      switch: 'v-switch',
      button: 'v-btn',
      file: 'v-file-input',
      date: 'v-date-picker',
      time: 'v-time-picker',
      range: 'v-slider'
    },
    wrapFormGroup(slot, props: FormGroupProps) {
      return h('v-col', {
        props: { cols: 12 }
      }, [
        props.label ? h('label', {}, props.label as any) : null,
        slot ? slot() : [],
        props.description ? h('span', { class: 'text-caption' }, props.description as any) : null
      ]);
    }
  };
}

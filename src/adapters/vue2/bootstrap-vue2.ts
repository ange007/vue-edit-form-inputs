import { h } from 'vue-demi';
import type { UIAdapter, FormGroupProps } from '../base/UIAdapter';

// Wrap old bootstrap-vue adapter to new UIAdapter format
export function createBootstrapVue2Adapter(): UIAdapter {
  return {
    name: 'bootstrap-vue2',
    vueVersion: 2,
    components: {
      formGroup: 'b-form-group',
      text: 'b-form-input',
      email: 'b-form-input',
      password: 'b-form-input',
      number: 'b-form-input',
      textarea: 'b-form-textarea',
      select: 'b-form-select',
      checkbox: 'b-form-checkbox',
      radio: 'b-form-radio',
      radioGroup: 'b-form-radio-group',
      switch: 'b-form-checkbox',
      button: 'b-button',
      file: 'b-form-file',
      date: 'b-form-input',
      time: 'b-form-input',
      range: 'b-form-input'
    },
    wrapFormGroup(slot, props: FormGroupProps) {
      return h('b-form-group', {
        props: {
          label: props.label,
          description: props.description,
          labelFor: props.for
        }
      }, slot ? slot() : []);
    }
  };
}

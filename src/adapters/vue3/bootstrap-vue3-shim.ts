import { h } from 'vue-demi';
import { createBootstrapVue3Shim } from '../../shims/bootstrap-vue3-shim';
import type { UIAdapter, FormGroupProps } from '../base/UIAdapter';

export const BootstrapVue3ShimAdapter: UIAdapter = {
  name: 'bootstrap-vue3-shim',
  vueVersion: 3,
  components: {
    formGroup: 'BFormGroup',
    text: 'BFormInput',
    email: 'BFormInput',
    number: 'BFormInput',
    textarea: 'BFormTextarea',
    select: 'BFormSelect',
    checkbox: 'BFormCheckbox',
    radio: 'BFormRadio',
    radioGroup: 'BFormRadioGroup',
    button: 'BButton',
    file: 'BFormFile'
  },
  install(app) {
    app.use(createBootstrapVue3Shim());
  },
  wrapFormGroup(slot, props: FormGroupProps) {
    const content = slot ? slot() : [];

    return h('BFormGroup', { label: props.label, description: props.description, labelFor: props.for }, content);
  }
};

export default BootstrapVue3ShimAdapter;

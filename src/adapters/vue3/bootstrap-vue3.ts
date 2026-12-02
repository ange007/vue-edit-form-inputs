import { h } from 'vue';
import type { UIAdapter, FormGroupProps } from '../base/UIAdapter';

/**
 * Bootstrap Vue 3 Adapter
 * Supports both bootstrap-vue-3 and bootstrap-vue-next packages
 *
 * Installation:
 * npm install bootstrap-vue-3
 * or
 * npm install bootstrap-vue-next
 */
export function createBootstrapVue3Adapter(): UIAdapter {
  return {
    name: 'bootstrap-vue3',
    vueVersion: 3,
    components: {
      formGroup: 'BFormGroup',

      text: 'BFormInput',
      email: 'BFormInput',
      password: 'BFormInput',
      number: 'BFormInput',
      url: 'BFormInput',
      tel: 'BFormInput',
      search: 'BFormInput',

      textarea: 'BFormTextarea',

      select: 'BFormSelect',

      checkbox: 'BFormCheckbox',
      checkboxGroup: 'BFormCheckboxGroup',
      radio: 'BFormRadio',
      radioGroup: 'BFormRadioGroup',

      // Switch (checkbox in switch mode)
      switch: 'BFormCheckbox',

      file: 'BFormFile',
      date: 'BFormInput',
      time: 'BFormInput',
      datetime: 'BFormInput',
      range: 'BFormInput',
      color: 'BFormInput',

      tags: 'BFormTags',

      spinbutton: 'BFormSpinbutton',

      button: 'BButton',

      inputGroup: 'BInputGroup',
      inputGroupText: 'BInputGroupText',
      inputGroupAppend: 'BInputGroupAppend',
      inputGroupPrepend: 'BInputGroupPrepend'
    },

    wrapFormGroup(slot, props: FormGroupProps) {
      const attrs: any = {
        label: props.label,
        description: props.description,
        labelFor: props.for
      };

      if (props.state !== undefined) {
        attrs.state = props.state;
      }

      if (props.invalidFeedback) {
        attrs.invalidFeedback = props.invalidFeedback;
      }

      return h('BFormGroup', attrs, {
        default: slot
      });
    }
  };
}

export const bootstrapVue3 = createBootstrapVue3Adapter();

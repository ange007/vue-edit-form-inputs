import { h } from 'vue-demi';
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
      // Form structure
      formGroup: 'BFormGroup',

      // Text inputs
      text: 'BFormInput',
      email: 'BFormInput',
      password: 'BFormInput',
      number: 'BFormInput',
      url: 'BFormInput',
      tel: 'BFormInput',
      search: 'BFormInput',

      // Text areas
      textarea: 'BFormTextarea',

      // Select
      select: 'BFormSelect',

      // Checkboxes and Radios
      checkbox: 'BFormCheckbox',
      checkboxGroup: 'BFormCheckboxGroup',
      radio: 'BFormRadio',
      radioGroup: 'BFormRadioGroup',

      // Switch (checkbox in switch mode)
      switch: 'BFormCheckbox',

      // Special inputs
      file: 'BFormFile',
      date: 'BFormInput',
      time: 'BFormInput',
      datetime: 'BFormInput',
      range: 'BFormInput',
      color: 'BFormInput',

      // Tags
      tags: 'BFormTags',

      // Spinbutton
      spinbutton: 'BFormSpinbutton',

      // Buttons
      button: 'BButton',

      // Input group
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

      // Add state for validation
      if (props.state !== undefined) {
        attrs.state = props.state;
      }

      // Add invalid feedback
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

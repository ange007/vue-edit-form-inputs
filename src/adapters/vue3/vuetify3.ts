import { h } from 'vue-demi';
import type { UIAdapter, FormGroupProps } from '../base/UIAdapter';

/**
 * Vuetify 3 Adapter
 * For Vuetify 3.x (Vue 3 only)
 *
 * Installation:
 * npm install vuetify@^3.0.0
 *
 * Breaking changes from Vuetify 2:
 * - Component names changed (VTextField instead of v-text-field in imports)
 * - Some props renamed (e.g., 'value' -> 'modelValue')
 * - Date/Time pickers might need separate packages
 */
export function createVuetify3Adapter(): UIAdapter {
  return {
    name: 'vuetify3',
    vueVersion: 3,
    components: {
      // Form structure
      formGroup: 'VCol',
      container: 'VContainer',
      row: 'VRow',

      // Text inputs
      text: 'VTextField',
      email: 'VTextField',
      password: 'VTextField',
      number: 'VTextField',
      url: 'VTextField',
      tel: 'VTextField',
      search: 'VTextField',

      // Text areas
      textarea: 'VTextarea',

      // Select and Autocomplete
      select: 'VSelect',
      autocomplete: 'VAutocomplete',
      combobox: 'VCombobox',

      // Checkboxes and Radios
      checkbox: 'VCheckbox',
      checkboxGroup: 'VCheckboxBtn', // Multiple checkboxes
      radio: 'VRadio',
      radioGroup: 'VRadioGroup',

      // Switch
      switch: 'VSwitch',

      // Special inputs
      file: 'VFileInput',

      // Sliders and Range
      range: 'VSlider',
      rangeSlider: 'VRangeSlider',
      slider: 'VSlider',

      // Color picker
      color: 'VColorPicker',

      // Date/Time (might need VuetifyDateAdapter)
      // Note: In Vuetify 3, date pickers might be in separate package
      // Install: npm install @vuetify/datepicker
      datePicker: 'VDatePicker',
      timePicker: 'VTimePicker',

      // Buttons
      button: 'VBtn',
      buttonGroup: 'VBtnGroup',

      // Chips (for tags)
      chip: 'VChip',
      chipGroup: 'VChipGroup',

      // Lists
      list: 'VList',
      listItem: 'VListItem',

      // Other
      divider: 'VDivider',
      spacer: 'VSpacer'
    },

    wrapFormGroup(slot, props: FormGroupProps) {
      return h('VCol', { cols: 12 }, [
        // Label
        props.label ? h('label', { class: 'v-label text-subtitle-2 mb-2' }, props.label as any) : null,

        // Slot content
        slot ? slot() : [],

        // Description/hint
        props.description ? h('div', { class: 'text-caption text-medium-emphasis mt-1' }, props.description as any) : null,

        // Error message
        props.invalidFeedback ? h('div', { class: 'text-caption text-error mt-1' }, props.invalidFeedback as any) : null
      ]);
    }
  };
}

export const vuetify3 = createVuetify3Adapter();

import { h } from 'vue';
import type { UIAdapter, FormGroupProps } from '../base/UIAdapter';

/**
 * Vuetify 3 Adapter
 * For Vuetify 3.x (Vue 3 only)
 *
 * Installation:
 * npm install vuetify@^3.0.0
 */
export function createVuetify3Adapter(): UIAdapter {
  return {
    name: 'vuetify3',
    vueVersion: 3,
    components: {
      formGroup: 'VCol',
      container: 'VContainer',
      row: 'VRow',

      text: 'VTextField',
      email: 'VTextField',
      password: 'VTextField',
      number: 'VTextField',
      url: 'VTextField',
      tel: 'VTextField',
      search: 'VTextField',

      textarea: 'VTextarea',

      select: 'VSelect',
      autocomplete: 'VAutocomplete',
      combobox: 'VCombobox',

      checkbox: 'VCheckbox',
      checkboxGroup: 'VCheckboxBtn',
      radio: 'VRadio',
      radioGroup: 'VRadioGroup',

      switch: 'VSwitch',

      file: 'VFileInput',

      range: 'VSlider',
      rangeSlider: 'VRangeSlider',
      slider: 'VSlider',

      color: 'VColorPicker',

      datePicker: 'VDatePicker',
      timePicker: 'VTimePicker',

      button: 'VBtn',
      buttonGroup: 'VBtnGroup',

      chip: 'VChip',
      chipGroup: 'VChipGroup',

      list: 'VList',
      listItem: 'VListItem',

      divider: 'VDivider',
      spacer: 'VSpacer'
    },

    wrapFormGroup(slot, props: FormGroupProps) {
      return h('VCol', { cols: 12 }, [
        props.label ? h('label', { class: 'v-label text-subtitle-2 mb-2' }, props.label as any) : null,

        slot ? slot() : [],

        props.description
          ? h('div', { class: 'text-caption text-medium-emphasis mt-1' }, props.description as any)
          : null,

        props.invalidFeedback ? h('div', { class: 'text-caption text-error mt-1' }, props.invalidFeedback as any) : null
      ]);
    }
  };
}

export const vuetify3 = createVuetify3Adapter();

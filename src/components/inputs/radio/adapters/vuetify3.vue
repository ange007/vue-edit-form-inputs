<template>
  <v-radio-group
    :id="id"
    :model-value="modelValue"
    :label="label"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :error="!!errorMessage"
    color="primary"
    hide-details="auto"
    @update:model-value="handleInput"
  >
    <v-radio
      v-for="(option, index) in options"
      :key="index"
      :label="optionText(option)"
      :value="option.value"
      :disabled="option.disabled"
    />
  </v-radio-group>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import { optionText } from '../../../../utils/options';
// vuetify's `./components` export has no `types` condition, so tsc cannot resolve it (it works at runtime).
// @ts-expect-error — TS resolution gap only; VRadioGroup, VRadio exist at runtime.
import { VRadioGroup, VRadio } from 'vuetify/components';

export interface RadioOption {
  value: unknown;
  text: string;
  disabled?: boolean;
}

export default defineComponent({
  name: 'Vuetify3RadioInput',

  components: { VRadioGroup, VRadio },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: null, default: null },
    options: { type: Array as PropType<RadioOption[]>, default: () => [] },
    label: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    errorMessage: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'input', 'change'],

  methods: {
    optionText,

    handleInput(value: unknown): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
      this.$emit('change', value);
    }
  }
});
</script>

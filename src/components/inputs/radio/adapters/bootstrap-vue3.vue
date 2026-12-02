<template>
  <b-form-radio-group
    :id="id"
    :model-value="modelValue"
    :options="normalizedOptions"
    :name="name || id"
    :disabled="disabled"
    :required="required"
    :stacked="stacked"
    :state="errorMessage ? false : null"
    @update:model-value="handleInput"
  />
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import { normalizeOptions } from '../../../../utils/options';
// bootstrap-vue-next's package metadata does not resolve under this tsconfig (the export exists at runtime).
// @ts-expect-error — TS resolution gap only; BFormRadioGroup exists at runtime.
import { BFormRadioGroup } from 'bootstrap-vue-next';

export interface RadioOption {
  value: unknown;
  text: string;
  disabled?: boolean;
}

export default defineComponent({
  name: 'BootstrapVue3RadioInput',

  components: { BFormRadioGroup },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: null, default: null },
    options: { type: Array as PropType<RadioOption[]>, default: () => [] },
    name: { type: String, default: '' },
    label: { type: String, default: '' },
    disabled: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    stacked: { type: Boolean, default: true },
    errorMessage: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'input', 'change'],

  computed: {
    // bootstrap-vue-next takes the option label from `text`; the server may send `label` (shape from InputsBuilder).
    normalizedOptions(): any[] {
      return normalizeOptions(this.options);
    }
  },

  methods: {
    handleInput(value: unknown): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
      this.$emit('change', value);
    }
  }
});
</script>

<template>
  <b-form-select
    :id="id"
    :model-value="modelValue"
    :options="normalizedOptions"
    :disabled="disabled"
    :required="required"
    :name="name"
    :state="errorMessage ? false : null"
    @update:model-value="handleInput"
    @change="handleChange"
  />
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import { normalizeOptions } from '../../../../utils/options';
// bootstrap-vue-next's package metadata does not resolve under this tsconfig (the export exists at runtime).
// @ts-expect-error — TS resolution gap only; BFormSelect exists at runtime.
import { BFormSelect } from 'bootstrap-vue-next';

export default defineComponent({
  name: 'BootstrapVue3SelectInput',

  components: { BFormSelect },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: null, default: null },
    options: { type: Array as PropType<any[]>, default: () => [] },
    label: { type: String, default: '' },
    disabled: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    errorMessage: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'input', 'change'],

  computed: {
    // bootstrap-vue-next takes the option label from `text`; the server may send `label` (select shape from InputsBuilder).
    normalizedOptions(): any[] {
      return normalizeOptions(this.options);
    }
  },

  methods: {
    handleInput(value: any): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
    },

    handleChange(value: any): void {
      this.$emit('change', value);
    }
  }
});
</script>

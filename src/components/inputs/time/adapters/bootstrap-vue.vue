<!-- Bootstrap-Vue adapter for Time Input -->
<!-- Uses b-form-timepicker component -->
<template>
  <b-form-timepicker
    :id="id"
    :value="modelValue"
    :locale="locale"
    :placeholder="placeholder"
    :disabled="disabled"
    :required="required"
    :state="errorMessage ? false : null"
    @input="handleInput"
    @change="handleChange"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'BootstrapTimeInput',

  props: {
    id: { type: String, default: '' },
    modelValue: { type: String, default: '' },
    locale: { type: String, default: undefined },
    placeholder: { type: String, default: '' },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    min: { type: String, default: undefined },
    max: { type: String, default: undefined },
    step: { type: Number, default: undefined },
    errorMessage: { type: String, default: '' }
  },

  emits: ['update:modelValue', 'change'],

  setup(props, { emit }) {
    const handleInput = (value: string) => {
      emit('update:modelValue', value);
    };

    const handleChange = (value: string) => {
      emit('change', value);
    };

    return { handleInput, handleChange };
  }
});
</script>

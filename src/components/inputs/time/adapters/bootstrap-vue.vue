<!--
    Bootstrap-Vue (v2) adapter for Time Input.

    The Vue 2 adapter used `<b-form-timepicker>`, which exists in `bootstrap-vue` (Vue 2) but
    not in `bootstrap-vue-next`. The SFC template parser resolves every tag at build time even
    when the file is only loaded lazily, so a Vue 3 host dies here with "BFormTimepicker is
    not exported by bootstrap-vue-next".

    A plain `<input type="time">` is the bvn-friendly equivalent for what this adapter uses:
    it supports min/max/step/value/disabled/required natively. `locale` is a no-op (the
    browser localises its own time picker), `state` becomes `is-invalid`.
  -->
<template>
  <input
    :id="id"
    type="time"
    class="form-control"
    :class="errorMessage ? 'is-invalid' : ''"
    :value="modelValue"
    :min="min"
    :max="max"
    :step="step"
    :placeholder="placeholder"
    :disabled="disabled"
    :required="required"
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

  setup(_, { emit }) {
    const handleInput = (e: Event) => {
      emit('update:modelValue', (e.target as HTMLInputElement).value);
    };

    const handleChange = (e: Event) => {
      emit('change', (e.target as HTMLInputElement).value);
    };

    return { handleInput, handleChange };
  }
});
</script>

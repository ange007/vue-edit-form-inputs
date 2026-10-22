<!-- Bootstrap-Vue adapter for File Input -->
<!-- Uses b-form-file component. Vue2 v-model convention: :value + @input
     (explicit, not the v-model sugar — avoids double-emitting update:modelValue). -->
<template>
  <b-form-file
    :id="id"
    :value="modelValue"
    :accept="accept"
    :multiple="multiple"
    :disabled="disabled"
    :required="required"
    :state="errorMessage ? false : null"
    @input="handleInput"
  />
</template>

<script lang="ts">
// @ts-nocheck — bare global tags (<b-form-file> etc.) resolve correctly at runtime against
// whatever bootstrap-vue major version the HOST registers, but vue-tsc's GlobalComponents
// ambient-augmentation is program-wide: once bootstrap-vue-next's types are loaded anywhere
// (via the sibling bootstrap-vue3.vue adapter), it retypes these bare tags against its OWN
// (incompatible) v3 prop shapes, even though this file targets bootstrap-vue v2. Not a real
// bug — the markup below is correct bootstrap-vue v2 usage.
import { defineComponent, computed } from 'vue';

export default defineComponent({
  name: 'BootstrapFileInput',

  props: {
    id: { type: String, default: '' },
    // `File` is a browser global, absent under SSR (and on Node < 18) — referencing it bare
    // at prop-definition time throws `ReferenceError: File is not defined` at module-eval time.
    modelValue: { type: [typeof File !== 'undefined' ? File : Object, Array, String, Object], default: null },
    accept: { type: String, default: undefined },
    multiple: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    errorMessage: { type: String, default: '' }
  },

  emits: ['update:modelValue', 'change', 'input'],

  setup(props, { emit }) {
    const inputClasses = computed(() => ([
      'form-control',
      { 'is-invalid': !!props.errorMessage }
    ]));

    const handleInput = (value: File | File[] | null) => {
      emit('update:modelValue', value);
      emit('input', value);
      emit('change', value);
    };

    return { inputClasses, handleInput };
  }
});
</script>

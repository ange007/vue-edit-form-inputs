<template>
  <component
    :is="adapterComponent"
    v-if="adapterComponent"
    :id="inputId"
    :aria-describedby="ariaDescribedby"
    :model-value="modelValue"
    :min="min"
    :max="max"
    :step="step"
    :locale="locale"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :placeholder="placeholder"
    :error-message="errorMessage"
    @update:modelValue="handleInput"
    @change="handleChange"
  />
  <input
    v-else
    :id="inputId"
    :class="sc('efi-control')"
    :aria-describedby="ariaDescribedby"
    type="time"
    :value="modelValue"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    @input="handleInputEvent"
    @change="handleChangeEvent"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { resolveAdapterComponent } from '../../../adapters/components';
import { useShellClasses } from '../../../composables/useShellClasses';

export default defineComponent({
  name: 'TimeInput',

  props: {
    ...baseInputProps,
    min: { type: String, default: undefined },
    max: { type: String, default: undefined },
    step: { type: [String, Number], default: undefined },
    locale: { type: String, default: undefined }
  },

  // `input` is a legacy no-op: it is declared for public-contract compatibility
  // but this wrapper no longer emits it (see handleInput).
  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  setup() {
    const { sc } = useShellClasses();

    return { sc };
  },

  data() {
    return {
      inputId: this.id || generateInputId()
    };
  },

  computed: {
    adapterComponent() {
      return resolveAdapterComponent('time', this.adapter, null);
    }
  },

  methods: {
    handleInput(value: any) {
      // Single event per change (dual-binding note: EditFormInputs binds both
      // `@input` and `@update:modelValue` to the same onInput handler).
      this.$emit('update:modelValue', value);
    },

    handleChange(value: any) {
      this.$emit('change', value);
    },

    handleInputEvent(event: Event) {
      const target = event.target as HTMLInputElement;

      this.handleInput(target.value);
    },

    handleChangeEvent(event: Event) {
      const target = event.target as HTMLInputElement;

      this.handleChange(target.value);
    }
  }
});
</script>

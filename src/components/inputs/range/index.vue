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
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :error-message="errorMessage"
    @update:modelValue="handleInput"
    @change="handleChange"
  />
  <input
    v-else
    :id="inputId"
    class="efi-range-native"
    :aria-describedby="ariaDescribedby"
    type="range"
    :value="modelValue"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    @input="handleInputEvent"
    @change="handleChangeEvent"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { resolveAdapterComponent } from '../../../adapters/components';

export default defineComponent({
  name: 'RangeInput',
  props: {
    ...baseInputProps,
    min: { type: [Number, String], default: 0 },
    max: { type: [Number, String], default: 100 },
    step: { type: [Number, String], default: 1 }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  data() {
    return {
      inputId: this.id || generateInputId()
    };
  },

  computed: {
    adapterComponent() {
      return resolveAdapterComponent('range', this.adapter, null);
    }
  },

  methods: {
    handleInput(value: any) {
      this.$emit('update:modelValue', value);
    },
    handleChange(value: any) {
      this.$emit('change', value);
    },
    // A number control holds a number: the typed text is converted (an empty or non-numeric text stays as typed).
    toNumber(raw: string) {
      return raw === '' || Number.isNaN(Number(raw)) ? raw : Number(raw);
    },
    handleInputEvent(event: Event) {
      this.handleInput(this.toNumber((event.target as HTMLInputElement).value));
    },
    handleChangeEvent(event: Event) {
      this.handleChange(this.toNumber((event.target as HTMLInputElement).value));
    }
  }
});
</script>

<style scoped>
.efi-range-native {
  display: block;
  width: 100%;
  height: 1.5rem;
  margin: 0;
  padding: 0;
  background: transparent;
  accent-color: var(--efi-color-primary, var(--efi-host-color-primary, #0d6efd));
}
</style>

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
    :precision="precision"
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
    type="number"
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
  name: 'SpinNumberInput',

  props: {
    ...baseInputProps,
    min: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    step: { type: [Number, String], default: 1 },
    precision: { type: Number, default: undefined }
  },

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
      return resolveAdapterComponent('spin-number', this.adapter, null);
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

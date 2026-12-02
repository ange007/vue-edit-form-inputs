<template>
  <v-text-field
    :id="id"
    :model-value="modelValue"
    type="number"
    :label="label"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :error="!!errorMessage"
    hide-details="auto"
    @update:model-value="handleInput"
  >
    <template #append>
      <div class="d-flex flex-column">
        <v-btn
          size="x-small"
          icon
          variant="text"
          :disabled="disabled || readonly || (max !== undefined && modelValue >= max)"
          @click="increment"
        >
          <v-icon size="small">mdi-chevron-up</v-icon>
        </v-btn>
        <v-btn
          size="x-small"
          icon
          variant="text"
          :disabled="disabled || readonly || (min !== undefined && modelValue <= min)"
          @click="decrement"
        >
          <v-icon size="small">mdi-chevron-down</v-icon>
        </v-btn>
      </div>
    </template>
  </v-text-field>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
// vuetify's `./components` export has no `types` condition, so tsc cannot resolve it (it works at runtime).
// @ts-expect-error — TS resolution gap only; VTextField, VBtn and VIcon exist at runtime.
import { VTextField, VBtn, VIcon } from 'vuetify/components';

export default defineComponent({
  name: 'Vuetify3SpinNumberInput',

  components: { VTextField, VBtn, VIcon },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: Number, default: 0 },
    label: { type: String, default: undefined },
    placeholder: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    min: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    step: { type: Number, default: 1 },
    errorMessage: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'input', 'change'],

  methods: {
    emitValue(value: number): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
      this.$emit('change', value);
    },

    handleInput(value: string | number): void {
      const numValue = typeof value === 'string' ? parseFloat(value) : value;

      if (!isNaN(numValue)) {
        this.emitValue(numValue);
      }
    },

    increment(): void {
      const newValue = (this.modelValue || 0) + (this.step || 1);

      if (this.max === undefined || newValue <= this.max) {
        this.emitValue(newValue);
      }
    },

    decrement(): void {
      const newValue = (this.modelValue || 0) - (this.step || 1);

      if (this.min === undefined || newValue >= this.min) {
        this.emitValue(newValue);
      }
    }
  }
});
</script>

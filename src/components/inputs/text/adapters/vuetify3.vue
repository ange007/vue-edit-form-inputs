<template>
  <v-text-field
    :id="id"
    :model-value="modelValue"
    :type="type"
    :label="label"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :error="!!errorMessage"
    hide-details="auto"
    @update:model-value="handleInput"
    @change="handleChange"
    @blur="handleBlur"
  >
    <!-- A password field: the reveal button is the eye inside the field (inline SVG: no icon font needed). -->
    <template v-if="revealable" #append-inner>
      <button
        type="button"
        class="efi-password-reveal"
        :disabled="disabled"
        :aria-label="revealLabel"
        :aria-controls="id"
        :title="revealLabel"
        @click="$emit('toggle-reveal')"
      >
        <reveal-icon :revealed="revealed" />
      </button>
    </template>
  </v-text-field>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
// vuetify's `./components` export has no `types` condition, so tsc cannot resolve it (it works at runtime).
// @ts-expect-error — TS resolution gap only; VTextField exists at runtime.
import { VTextField } from 'vuetify/components';
import RevealIcon from '../RevealIcon.vue';

export default defineComponent({
  name: 'Vuetify3TextInput',

  components: { VTextField, RevealIcon },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: [String, Number] as PropType<string | number>, default: '' },
    type: { type: String, default: 'text' },
    label: { type: String, default: undefined },
    placeholder: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    errorMessage: { type: String, default: undefined },
    // A password field: the form asks the adapter for the reveal button inside the field.
    revealable: { type: Boolean, default: false },
    revealed: { type: Boolean, default: false },
    revealLabel: { type: String, default: '' }
  },

  emits: ['update:modelValue', 'input', 'change', 'blur', 'toggle-reveal'],

  methods: {
    handleInput(value: string | number): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
    },

    handleChange(value: string | number): void {
      this.$emit('change', value);
    },

    handleBlur(event: Event): void {
      this.$emit('blur', event);
    }
  }
});
</script>

<style scoped>
.efi-password-reveal {
  display: inline-flex;
  align-items: center;
  padding: 0;
  color: inherit;
  cursor: pointer;
  background: none;
  border: 0;
  opacity: 0.7;
}

.efi-password-reveal:hover:not(:disabled),
.efi-password-reveal:focus-visible {
  opacity: 1;
}

.efi-password-reveal:disabled {
  cursor: not-allowed;
  opacity: 0.4;
}
</style>

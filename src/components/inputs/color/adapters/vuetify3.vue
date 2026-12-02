<!-- A compact swatch + hex field; the picker opens in a menu, so a colour inside a gradient stop stays one row. -->
<template>
  <div class="efi-color-v" role="group" :aria-describedby="ariaDescribedby">
    <v-menu :close-on-content-click="false" :disabled="disabled || readonly">
      <template #activator="{ props: activatorProps }">
        <button
          type="button"
          class="efi-color-v__swatch"
          :style="{ backgroundColor: swatch }"
          :disabled="disabled"
          :aria-label="modelValue || swatch"
          v-bind="activatorProps"
        ></button>
      </template>
      <v-color-picker
        :model-value="pickerValue"
        mode="hex"
        :modes="['hex', 'rgb', 'hsl']"
        :disabled="disabled"
        @update:model-value="handleInput"
      />
    </v-menu>
    <v-text-field
      :id="id"
      :aria-describedby="ariaDescribedby"
      :model-value="modelValue"
      :disabled="disabled"
      :readonly="readonly"
      :error="!!errorMessage"
      density="compact"
      hide-details="auto"
      spellcheck="false"
      @update:model-value="handleText"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
// vuetify's `./components` export has no `types` condition, so tsc cannot resolve it (it works at runtime).
// @ts-expect-error — TS resolution gap only; VMenu, VTextField and VColorPicker exist at runtime.
import { VMenu, VTextField, VColorPicker } from 'vuetify/components';

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

export default defineComponent({
  name: 'Vuetify3ColorInput',

  components: { VMenu, VTextField, VColorPicker },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: String, default: '#000000' },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    errorMessage: { type: String, default: undefined },
    ariaDescribedby: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'input', 'change'],

  computed: {
    // The swatch shows a valid 3/6/8-digit hex as it is (CSS reads all three); an empty or unreadable value shows
    // no colour at all rather than a black one.
    swatch(): string {
      return HEX.test(this.modelValue || '') ? this.modelValue : 'transparent';
    },

    // The picker needs a full hex: 3 digits are expanded, nothing set starts from black.
    pickerValue(): string {
      const value = this.modelValue || '';

      if (/^#[0-9a-f]{3}$/i.test(value)) {
        return `#${[...value.slice(1)].map(c => c + c).join('')}`;
      }

      return HEX.test(value) ? value : '#000000';
    }
  },

  methods: {
    handleInput(value: string): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
      this.$emit('change', value);
    },

    // A half-typed value is not a colour yet: only a complete hex goes to the model. An emptied field clears
    // the value unless the field is required.
    handleText(value: string | null): void {
      const text = (value || '').trim();

      if (text === '' ? !this.required : HEX.test(text)) {
        this.handleInput(text);
      }
    }
  }
});
</script>

<style scoped>
.efi-color-v {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  max-width: 14rem;
}

.efi-color-v__swatch {
  flex: 0 0 auto;
  width: 2.25rem;
  height: 2.25rem;
  padding: 0;
  cursor: pointer;
  border: 1px solid var(--efi-color-border-strong, rgba(128, 128, 128, 0.6));
  border-radius: var(--efi-radius, 0.375rem);
}

.efi-color-v__swatch:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>

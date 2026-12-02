<!-- A text field with the browser date control: it shows the value and the mask (a Vuetify date picker menu has neither, and rendered an empty box). -->
<template>
  <v-text-field
    :id="id"
    :aria-describedby="ariaDescribedby"
    :model-value="fieldValue"
    :type="fieldType"
    :label="label"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :min="min"
    :max="max"
    :error="!!errorMessage"
    hide-details="auto"
    @update:model-value="handleChange"
  />
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
// vuetify's `./components` export has no `types` condition, so tsc cannot resolve it (it works at runtime).
// @ts-expect-error — TS resolution gap only; VTextField exists at runtime.
import { VTextField } from 'vuetify/components';

export default defineComponent({
  name: 'Vuetify3DateInput',

  components: { VTextField },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: [String, Object] as PropType<string | { start?: string }>, default: '' },
    type: { type: String, default: 'date' },
    label: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    min: { type: String, default: undefined },
    max: { type: String, default: undefined },
    errorMessage: { type: String, default: undefined },
    ariaDescribedby: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'input', 'change'],

  computed: {
    fieldType(): string {
      return ['month', 'week'].includes(this.type) ? this.type : 'date';
    },

    // The native control only takes YYYY-MM-DD (YYYY-MM for a month): a datetime model ("2026-12-01 10:00:00",
    // "2026-12-01T10:00:00Z") shows its date part. The model is untouched until the user edits; an edit emits the
    // control's own value, like the native and bootstrap adapters.
    fieldValue(): string {
      const raw = this.modelValue;
      // A date-range model is {start, end}: the single field edits the start, like the native fallback.
      const value = raw && typeof raw === 'object' ? raw.start || '' : raw || '';
      const match = String(value).match(this.fieldType === 'month' ? /^\d{4}-\d{2}/ : /^\d{4}-\d{2}-\d{2}/);

      return match ? match[0] : String(value);
    }
  },

  methods: {
    handleChange(value: string | null): void {
      const next = value || '';

      this.$emit('update:modelValue', next);
      this.$emit('input', next);
      this.$emit('change', next);
    }
  }
});
</script>

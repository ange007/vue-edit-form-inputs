<!-- A text field with the browser time control: it shows the value and the mask (a Vuetify time picker menu rendered an empty box). -->
<template>
  <v-text-field
    :id="id"
    :aria-describedby="ariaDescribedby"
    :model-value="fieldValue"
    type="time"
    :label="label"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :min="min"
    :max="max"
    :step="step"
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
  name: 'Vuetify3TimeInput',

  components: { VTextField },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: String, default: '' },
    label: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    min: { type: String, default: undefined },
    max: { type: String, default: undefined },
    step: { type: [String, Number] as PropType<string | number>, default: undefined },
    errorMessage: { type: String, default: undefined },
    ariaDescribedby: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'input', 'change'],

  computed: {
    // The native control only takes HH:MM[:SS]: a datetime model ("2026-12-01 10:00:00", "2026-12-01T10:00:00Z")
    // shows its time part (seconds only when `step` asks for them). The model is untouched until the user edits;
    // an edit emits the control's own value, like the native and bootstrap adapters.
    fieldValue(): string {
      const value = String(this.modelValue ?? '');
      const match = value.match(/(?:^|[T\s])(\d{2}:\d{2})(:\d{2}(?:\.\d+)?)?/);

      if (!match) {
        return value;
      }

      return this.step !== undefined && Number(this.step) < 60 && match[2] ? match[1] + match[2].slice(0, 3) : match[1];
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

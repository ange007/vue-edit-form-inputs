<template>
  <div>
    <label v-if="label" :for="id" class="block text-sm font-medium text-[color:var(--efi-color-text,#333)] mb-1">{{
      label
    }}</label>

    <div v-if="range" class="flex items-center gap-2">
      <input
        :id="`${id}-start`"
        type="date"
        :value="startValue"
        :min="min"
        :max="max"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        class="block w-full rounded-md border px-3 py-2 text-sm shadow-sm bg-[color:var(--efi-color-surface,#fff)] text-[color:var(--efi-color-text,#333)] focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-60 disabled:bg-[color:var(--efi-color-surface-muted,#f5f5f5)]"
        :aria-invalid="errorMessage ? 'true' : undefined"
        :aria-describedby="ariaDescribedby"
        :class="
          errorMessage
            ? 'border-[color:var(--efi-color-danger,#dc3545)]'
            : 'border-[color:var(--efi-color-border,#ced4da)]'
        "
        @input="onStartInputEvent($event)"
        @change="onStartChangeEvent($event)"
      />
      <span class="text-[color:var(--efi-color-text-muted,#666)] text-sm">-</span>
      <input
        :id="`${id}-end`"
        type="date"
        :value="endValue"
        :min="min"
        :max="max"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        class="block w-full rounded-md border px-3 py-2 text-sm shadow-sm bg-[color:var(--efi-color-surface,#fff)] text-[color:var(--efi-color-text,#333)] focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-60 disabled:bg-[color:var(--efi-color-surface-muted,#f5f5f5)]"
        :aria-invalid="errorMessage ? 'true' : undefined"
        :aria-describedby="ariaDescribedby"
        :class="
          errorMessage
            ? 'border-[color:var(--efi-color-danger,#dc3545)]'
            : 'border-[color:var(--efi-color-border,#ced4da)]'
        "
        @input="onEndInputEvent($event)"
        @change="onEndChangeEvent($event)"
      />
    </div>

    <input
      v-else
      :id="id"
      :type="nativeType"
      :value="modelValue"
      :min="min"
      :max="max"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      class="block w-full rounded-md border px-3 py-2 text-sm shadow-sm bg-[color:var(--efi-color-surface,#fff)] text-[color:var(--efi-color-text,#333)] focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-60 disabled:bg-[color:var(--efi-color-surface-muted,#f5f5f5)]"
      :aria-invalid="errorMessage ? 'true' : undefined"
      :aria-describedby="ariaDescribedby"
      :class="
        errorMessage
          ? 'border-[color:var(--efi-color-danger,#dc3545)]'
          : 'border-[color:var(--efi-color-border,#ced4da)]'
      "
      @input="onInputEvent($event)"
      @change="onChangeEvent($event)"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

type DateRange = { start: string; end: string };

export default defineComponent({
  name: 'TailwindDateInput',

  props: {
    ...baseAdapterProps,
    modelValue: {
      type: [String, Object] as PropType<string | DateRange>,
      default: ''
    },
    type: {
      type: String as PropType<'date' | 'month' | 'week' | 'date-range' | 'date-time'>,
      default: 'date'
    },
    range: { type: Boolean, default: false },
    min: { type: String, default: undefined },
    max: { type: String, default: undefined }
  },

  emits: baseAdapterEmits,

  computed: {
    nativeType(): string {
      if (this.type === 'date-time') {
        return 'datetime-local';
      }

      if (this.type === 'date-range') {
        return 'date';
      }

      return this.type;
    },

    startValue(): string {
      if (this.range && typeof this.modelValue === 'object' && this.modelValue) {
        return (this.modelValue as DateRange).start || '';
      }

      return '';
    },

    endValue(): string {
      if (this.range && typeof this.modelValue === 'object' && this.modelValue) {
        return (this.modelValue as DateRange).end || '';
      }

      return '';
    }
  },

  methods: {
    handleInput(value: unknown): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
    },

    handleChange(value: unknown): void {
      this.$emit('change', value);
    },

    handleStartInput(value: string): void {
      this.handleInput({ start: value, end: this.endValue });
    },

    handleEndInput(value: string): void {
      this.handleInput({ start: this.startValue, end: value });
    },

    handleStartChange(value: string): void {
      this.handleChange({ start: value, end: this.endValue });
    },

    handleEndChange(value: string): void {
      this.handleChange({ start: this.startValue, end: value });
    },

    onInputEvent(event: Event): void {
      this.handleInput((event.target as HTMLInputElement).value);
    },

    onChangeEvent(event: Event): void {
      this.handleChange((event.target as HTMLInputElement).value);
    },

    onStartInputEvent(event: Event): void {
      this.handleStartInput((event.target as HTMLInputElement).value);
    },

    onEndInputEvent(event: Event): void {
      this.handleEndInput((event.target as HTMLInputElement).value);
    },

    onStartChangeEvent(event: Event): void {
      this.handleStartChange((event.target as HTMLInputElement).value);
    },

    onEndChangeEvent(event: Event): void {
      this.handleEndChange((event.target as HTMLInputElement).value);
    }
  }
});
</script>

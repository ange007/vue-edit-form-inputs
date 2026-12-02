<template>
  <div class="date-range">
    <input
      :id="inputId + '_start'"
      type="date"
      :value="startValue"
      :placeholder="startPlaceholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :aria-describedby="ariaDescribedby"
      :min="min"
      :max="endValue || max"
      class="date-range__start"
      :class="[sc('efi-control'), { 'is-invalid': errorMessage || hasRangeError }]"
      :aria-label="rangeLabel(startLabel)"
      @input="onStartInput"
      @change="emitChange"
    />
    <span class="date-range__separator" aria-hidden="true">—</span>
    <input
      :id="inputId + '_end'"
      type="date"
      :value="endValue"
      :placeholder="endPlaceholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :aria-describedby="ariaDescribedby"
      :min="startValue || min"
      :max="max"
      class="date-range__end"
      :class="[sc('efi-control'), { 'is-invalid': errorMessage || hasRangeError }]"
      :aria-label="rangeLabel(endLabel)"
      @input="onEndInput"
      @change="emitChange"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { useShellClasses } from '../../../composables/useShellClasses';
import { useUiI18n } from '../../../composables/useUiI18n';

export interface DateRangeValue {
  start: string;
  end: string;
}

export default defineComponent({
  name: 'DateRangeInput',

  props: {
    ...baseInputProps,
    min: { type: String, default: undefined },
    max: { type: String, default: undefined },
    startPlaceholder: { type: String, default: 'Start' },
    endPlaceholder: { type: String, default: 'End' }
  },

  emits: ['update:modelValue', 'change', 'input'],

  setup() {
    const { sc } = useShellClasses();
    const i18n = useUiI18n();

    return { sc, i18n };
  },

  data() {
    return {
      inputId: this.id || generateInputId()
    };
  },

  computed: {
    startLabel(): string {
      return this.i18n.t('dateRange.start');
    },
    endLabel(): string {
      return this.i18n.t('dateRange.end');
    },
    rangeValue(): DateRangeValue {
      const v = this.modelValue;

      if (v && typeof v === 'object' && !Array.isArray(v)) {
        return { start: (v as any).start || '', end: (v as any).end || '' };
      }

      return { start: '', end: '' };
    },
    startValue(): string {
      return this.rangeValue.start;
    },
    endValue(): string {
      return this.rangeValue.end;
    },
    hasRangeError(): boolean {
      const { start, end } = this.rangeValue;

      return !!(start && end && start > end);
    }
  },

  methods: {
    rangeLabel(part: string): string {
      return this.label ? `${this.label} — ${part}` : part;
    },
    emitValue(start: string, end: string) {
      const value = { start, end };

      this.$emit('update:modelValue', value);
      this.$emit('input', value);
    },
    onStartInput(event: Event) {
      const start = (event.target as HTMLInputElement).value;

      this.emitValue(start, this.endValue);
    },
    onEndInput(event: Event) {
      const end = (event.target as HTMLInputElement).value;

      this.emitValue(this.startValue, end);
    },
    emitChange() {
      this.$emit('change', this.rangeValue);
    }
  }
});
</script>

<style scoped>
.date-range {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
}

.date-range__start,
.date-range__end {
  flex: 1 1 auto;
  min-width: 0;
}

.date-range__separator {
  color: var(--text-muted, var(--efi-color-text-muted, var(--efi-host-color-text-muted, #6c757d)));
  flex: 0 0 auto;
  user-select: none;
}
</style>

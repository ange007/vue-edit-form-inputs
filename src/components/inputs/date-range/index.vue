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
      :min="min"
      :max="endValue || max"
      class="form-control-native date-range__start"
      :class="{ 'is-invalid': errorMessage || hasRangeError }"
      :aria-label="label ? label + ' — start' : 'Start date'"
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
      :min="startValue || min"
      :max="max"
      class="form-control-native date-range__end"
      :class="{ 'is-invalid': errorMessage || hasRangeError }"
      :aria-label="label ? label + ' — end' : 'End date'"
      @input="onEndInput"
      @change="emitChange"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';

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

  data() {
    return {
      inputId: this.id || generateInputId()
    };
  },

  computed: {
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
  color: var(--text-muted, #6c757d);
  flex: 0 0 auto;
  user-select: none;
}
</style>

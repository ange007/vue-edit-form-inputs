<!--
    Bootstrap-Vue (v2) adapter for Date Input.

    The Vue 2 adapter historically used `<b-form-datepicker>`, which exists in `bootstrap-vue`
    (Vue 2) but not in `bootstrap-vue-next`. Hosts that mount this package on bvn get a
    build-time error from Vite because the SFC template parser resolves every tag up front,
    even when the component is only loaded lazily.

    A plain `<input type="date">` is the bvn-friendly equivalent for the subset the adapter
    actually uses: it supports min/max/value/disabled/required natively. `state` is rendered
    as `is-valid`/`is-invalid` (Bootstrap 4 classes), `clearable` as an extra "x" button,
    `locale` becomes a no-op (the browser localises the date picker itself), and the
    placeholder/value plumbing matches what the surrounding EFI input consumes.
  -->
<template>
  <div v-if="range" class="d-flex gap-2 align-items-center">
    <div class="position-relative flex-grow-1">
      <input
        :id="`${id}-start`"
        type="date"
        class="form-control"
        :class="stateClass"
        :value="startValue"
        :min="min"
        :max="max"
        :placeholder="placeholder"
        :disabled="disabled"
        :required="required"
        @input="handleStartInput"
        @change="handleStartChange"
      />
      <button
        v-if="clearable && startValue"
        type="button"
        class="btn btn-sm position-absolute end-0 top-0 h-100 px-2"
        :style="{ border: 'none', background: 'transparent' }"
        :disabled="disabled"
        @click="handleClear('start')"
        :aria-label="`Clear ${id}-start`"
      >×</button>
    </div>
    <span class="mx-1 text-muted">{{ rangeToLabel }}</span>
    <div class="position-relative flex-grow-1">
      <input
        :id="`${id}-end`"
        type="date"
        class="form-control"
        :class="stateClass"
        :value="endValue"
        :min="min"
        :max="max"
        :placeholder="placeholder"
        :disabled="disabled"
        :required="required"
        @input="handleEndInput"
        @change="handleEndChange"
      />
      <button
        v-if="clearable && endValue"
        type="button"
        class="btn btn-sm position-absolute end-0 top-0 h-100 px-2"
        :style="{ border: 'none', background: 'transparent' }"
        :disabled="disabled"
        @click="handleClear('end')"
        :aria-label="`Clear ${id}-end`"
      >×</button>
    </div>
  </div>

  <div v-else class="position-relative">
    <input
      :id="id"
      type="date"
      class="form-control"
      :class="stateClass"
      :value="modelValue"
      :min="min"
      :max="max"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      @input="handleInput"
      @change="handleChange"
    />
    <button
      v-if="clearable && modelValue"
      type="button"
      class="btn btn-sm position-absolute end-0 top-0 h-100 px-2"
      :style="{ border: 'none', background: 'transparent' }"
      :disabled="disabled"
      @click="handleClear(null)"
      :aria-label="`Clear ${id}`"
    >×</button>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, type PropType } from 'vue';
import { getEFITexts } from '../../../../utils/localeTexts';

export default defineComponent({
  name: 'BootstrapDateInput',

  props: {
    id: { type: String, default: '' },
    modelValue: { type: [String, Object] as PropType<string | { start: string; end: string }>, default: '' },
    type: { type: String as PropType<'date' | 'datetime-local' | 'month' | 'week' | 'time'>, default: 'date' },
    range: { type: Boolean, default: false },
    locale: { type: String, default: undefined },
    placeholder: { type: String, default: '' },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    clearable: { type: Boolean, default: false },
    min: { type: String, default: undefined },
    max: { type: String, default: undefined },
    errorMessage: { type: String, default: '' }
  },

  emits: ['update:modelValue', 'change', 'input'],

  setup(props, { emit }) {
    const rangeToLabel = computed(() => getEFITexts(props.locale).dateRange.to);

    const stateClass = computed(() => {
      if (props.errorMessage) return 'is-invalid';
      return '';
    });

    const startValue = computed(() => {
      if (props.range && typeof props.modelValue === 'object' && props.modelValue) {
        return (props.modelValue as any).start || '';
      }
      return '';
    });

    const endValue = computed(() => {
      if (props.range && typeof props.modelValue === 'object' && props.modelValue) {
        return (props.modelValue as any).end || '';
      }
      return '';
    });

    const handleInput = (e: Event) => {
      const value = (e.target as HTMLInputElement).value;
      emit('update:modelValue', value);
      emit('input', value);
    };

    const handleChange = (e: Event) => {
      emit('change', (e.target as HTMLInputElement).value);
    };

    const handleStartInput = (e: Event) => {
      const value = (e.target as HTMLInputElement).value;
      const rangeValue = { start: value, end: endValue.value };
      emit('update:modelValue', rangeValue);
      emit('input', rangeValue);
    };

    const handleEndInput = (e: Event) => {
      const value = (e.target as HTMLInputElement).value;
      const rangeValue = { start: startValue.value, end: value };
      emit('update:modelValue', rangeValue);
      emit('input', rangeValue);
    };

    const handleStartChange = (e: Event) => {
      emit('change', { start: (e.target as HTMLInputElement).value, end: endValue.value });
    };

    const handleEndChange = (e: Event) => {
      emit('change', { start: startValue.value, end: (e.target as HTMLInputElement).value });
    };

    const handleClear = (which: 'start' | 'end' | null) => {
      if (props.range && which) {
        const rangeValue = {
          start: which === 'start' ? '' : startValue.value,
          end: which === 'end' ? '' : endValue.value,
        };
        emit('update:modelValue', rangeValue);
        emit('input', rangeValue);
      } else {
        emit('update:modelValue', '');
        emit('input', '');
      }
    };

    return {
      rangeToLabel,
      startValue,
      endValue,
      stateClass,
      handleInput,
      handleChange,
      handleStartInput,
      handleEndInput,
      handleStartChange,
      handleEndChange,
      handleClear,
    };
  }
});
</script>

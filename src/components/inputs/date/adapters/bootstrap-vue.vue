<!-- Bootstrap-Vue adapter for Date Input -->
<!-- Uses b-form-datepicker component -->
<template>
  <div v-if="range" class="d-flex gap-2 align-items-center">
    <b-form-datepicker
      :id="`${id}-start`"
      :value="startValue"
      :min="min"
      :max="max"
      :locale="locale"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      :reset-button="clearable"
      :state="errorMessage ? false : null"
      @input="handleStartInput"
      @change="handleStartChange"
    />
    <span class="mx-1 text-muted">{{ rangeToLabel }}</span>
    <b-form-datepicker
      :id="`${id}-end`"
      :value="endValue"
      :min="min"
      :max="max"
      :locale="locale"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      :reset-button="clearable"
      :state="errorMessage ? false : null"
      @input="handleEndInput"
      @change="handleEndChange"
    />
  </div>

  <b-form-datepicker
    v-else
    :id="id"
    :value="modelValue"
    :min="min"
    :max="max"
    :locale="locale"
    :placeholder="placeholder"
    :disabled="disabled"
    :required="required"
    :reset-button="clearable"
    :state="errorMessage ? false : null"
    @input="handleInput"
    @change="handleChange"
  />
</template>

<script lang="ts">
// @ts-nocheck — bare global tags (<b-form-datepicker> etc.) resolve correctly at runtime against
// whatever bootstrap-vue major version the HOST registers, but vue-tsc's GlobalComponents
// ambient-augmentation is program-wide: once bootstrap-vue-next's types are loaded anywhere
// (via the sibling bootstrap-vue3.vue adapter), it retypes these bare tags against its OWN
// (incompatible) v3 prop shapes, even though this file targets bootstrap-vue v2. Not a real
// bug — the markup below is correct bootstrap-vue v2 usage.
import { defineComponent, computed, type PropType } from 'vue';
import { getEFITexts } from '../../../../utils/localeTexts';

export default defineComponent({
  name: 'BootstrapDateInput',

  props: {
    id: {
      type: String,
      default: ''
    },
    modelValue: {
      type: [String, Object] as PropType<string | { start: string; end: string }>,
      default: ''
    },
    type: {
      type: String as PropType<'date' | 'datetime-local' | 'month' | 'week' | 'time'>,
      default: 'date'
    },
    range: {
      type: Boolean,
      default: false
    },
    locale: {
      type: String,
      default: undefined
    },
    placeholder: {
      type: String,
      default: ''
    },
    disabled: {
      type: Boolean,
      default: false
    },
    readonly: {
      type: Boolean,
      default: false
    },
    required: {
      type: Boolean,
      default: false
    },
    clearable: {
      type: Boolean,
      default: false
    },
    min: {
      type: String,
      default: undefined
    },
    max: {
      type: String,
      default: undefined
    },
    errorMessage: {
      type: String,
      default: ''
    }
  },

  emits: ['update:modelValue', 'change', 'input'],

  setup(props, { emit }) {
    const rangeToLabel = computed(() => getEFITexts(props.locale).dateRange.to);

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

    const handleInput = (value: string) => {
      emit('update:modelValue', value);
      emit('input', value);
    };

    const handleChange = (value: string) => {
      emit('change', value);
    };

    const handleStartInput = (value: string) => {
      const rangeValue = { start: value, end: endValue.value };

      emit('update:modelValue', rangeValue);
      emit('input', rangeValue);
    };

    const handleEndInput = (value: string) => {
      const rangeValue = { start: startValue.value, end: value };

      emit('update:modelValue', rangeValue);
      emit('input', rangeValue);
    };

    const handleStartChange = (value: string) => {
      emit('change', { start: value, end: endValue.value });
    };

    const handleEndChange = (value: string) => {
      emit('change', { start: startValue.value, end: value });
    };

    return {
      rangeToLabel,
      startValue,
      endValue,
      handleInput,
      handleChange,
      handleStartInput,
      handleEndInput,
      handleStartChange,
      handleEndChange
    };
  }
});
</script>

<!-- Bootstrap-Vue adapter for Number Input -->
<template>
  <b-form-input
    :id="id"
    type="number"
    :value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :min="min"
    :max="max"
    :step="computedStep"
    :state="errorMessage ? false : null"
    @input="handleInput"
    @change="handleChange"
  />
</template>

<script lang="ts">
// @ts-nocheck — bare global tags (<b-form-input> etc.) resolve correctly at runtime against
// whatever bootstrap-vue major version the HOST registers, but vue-tsc's GlobalComponents
// ambient-augmentation is program-wide: once bootstrap-vue-next's types are loaded anywhere
// (via the sibling bootstrap-vue3.vue adapter), it retypes these bare tags against its OWN
// (incompatible) v3 prop shapes, even though this file targets bootstrap-vue v2. Not a real
// bug — the markup below is correct bootstrap-vue v2 usage.
import { defineComponent, computed } from 'vue';

export default defineComponent({
  name: 'BootstrapNumberInput',

  props: {
    id: {
      type: String,
      default: ''
    },
    modelValue: {
      type: [Number, String],
      default: null
    },
    min: {
      type: Number,
      default: undefined
    },
    max: {
      type: Number,
      default: undefined
    },
    step: {
      type: Number,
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
    precision: {
      type: Number,
      default: undefined
    },
    errorMessage: {
      type: String,
      default: ''
    }
  },

  emits: ['update:modelValue', 'change', 'input'],

  setup(props, { emit }) {
    const inputClasses = computed(() => ([
      'form-control',
      {
        'is-invalid': !!props.errorMessage,
        'is-valid': props.errorMessage === '' && props.modelValue !== null
      }
    ]));

    const computedStep = computed(() => {
      if (props.step) {
return props.step;
}

      if (props.precision !== undefined) {
        return 1 / Math.pow(10, props.precision);
      }

      return undefined;
    });

    const parseValue = (value: string): number | null => {
      if (value === '' || value === null || value === undefined) {
        return null;
      }

      const parsed = parseFloat(value);

      if (isNaN(parsed)) {
        return null;
      }

      let result = parsed;

      if (props.min !== undefined && result < props.min) {
        result = props.min;
      }

      if (props.max !== undefined && result > props.max) {
        result = props.max;
      }

      if (props.precision !== undefined) {
        result = parseFloat(result.toFixed(props.precision));
      }

      return result;
    };

    // Bootstrap Vue 2 emits raw value (string|number) from b-form-input;
    // native DOM emits an Event. Accept both shapes.
    const extractRaw = (eventOrValue: any): string => {
      if (eventOrValue && typeof eventOrValue === 'object' && 'target' in eventOrValue && eventOrValue.target) {
        return String((eventOrValue.target as HTMLInputElement).value ?? '');
      }

      return eventOrValue == null ? '' : String(eventOrValue);
    };

    const handleInput = (eventOrValue: any) => {
      const value = parseValue(extractRaw(eventOrValue));

      emit('update:modelValue', value);
      emit('input', value);
    };

    const handleChange = (eventOrValue: any) => {
      const value = parseValue(extractRaw(eventOrValue));

      emit('change', value);
    };

    return {
      inputClasses,
      computedStep,
      handleInput,
      handleChange
    };
  }
});
</script>

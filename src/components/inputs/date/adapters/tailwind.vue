<!-- Tailwind adapter for Date Input. Plain HTML + Tailwind utility classes — no framework
     package dependency (works with any Tailwind setup, nothing to install).
     Supports the same shapes as the other adapters: single date/month/week/date-time via
     the matching native <input type="..."> and date-range via two side-by-side pickers. -->
<template>
  <div>
    <label v-if="label" :for="id" class="block text-sm font-medium text-gray-700 mb-1">{{ label }}</label>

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
        class="block w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        :class="errorMessage ? 'border-red-500' : 'border-gray-300'"
        @input="onStartInputEvent($event)"
        @change="onStartChangeEvent($event)"
      />
      <span class="text-gray-500 text-sm">-</span>
      <input
        :id="`${id}-end`"
        type="date"
        :value="endValue"
        :min="min"
        :max="max"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        class="block w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        :class="errorMessage ? 'border-red-500' : 'border-gray-300'"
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
      class="block w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      :class="errorMessage ? 'border-red-500' : 'border-gray-300'"
      @input="onInputEvent($event)"
      @change="onChangeEvent($event)"
    />

    <p v-if="errorMessage" class="mt-1 text-sm text-red-600">{{ errorMessage }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, type PropType } from 'vue';
import { baseAdapterProps, baseAdapterEmits, createValueHandlers } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'TailwindDateInput',

  props: {
    ...baseAdapterProps,
    modelValue: {
      type: [String, Object] as PropType<string | { start: string; end: string }>,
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

  setup(props, { emit }) {
    const { handleInput, handleChange } = createValueHandlers(emit);

    // Map our logical types to valid native <input type="..."> values
    const nativeType = computed(() => {
      if (props.type === 'date-time') {
        return 'datetime-local';
      }

      if (props.type === 'date-range') {
        return 'date';
      }

      return props.type;
    });

    const startValue = computed(() => {
      if (props.range && typeof props.modelValue === 'object' && props.modelValue) {
        return (props.modelValue as { start: string; end: string }).start || '';
      }

      return '';
    });

    const endValue = computed(() => {
      if (props.range && typeof props.modelValue === 'object' && props.modelValue) {
        return (props.modelValue as { start: string; end: string }).end || '';
      }

      return '';
    });

    const handleStartInput = (value: string): void => {
      handleInput({ start: value, end: endValue.value });
    };

    const handleEndInput = (value: string): void => {
      handleInput({ start: startValue.value, end: value });
    };

    const handleStartChange = (value: string): void => {
      handleChange({ start: value, end: endValue.value });
    };

    const handleEndChange = (value: string): void => {
      handleChange({ start: startValue.value, end: value });
    };

    // Casts live here (real TS) rather than inline in the template — Vue2's babel-based
    // template compiler can't parse `as` type-assertion syntax in template expressions.
    const onInputEvent = (event: Event): void => handleInput((event.target as HTMLInputElement).value);
    const onChangeEvent = (event: Event): void => handleChange((event.target as HTMLInputElement).value);
    const onStartInputEvent = (event: Event): void => handleStartInput((event.target as HTMLInputElement).value);
    const onEndInputEvent = (event: Event): void => handleEndInput((event.target as HTMLInputElement).value);
    const onStartChangeEvent = (event: Event): void => handleStartChange((event.target as HTMLInputElement).value);
    const onEndChangeEvent = (event: Event): void => handleEndChange((event.target as HTMLInputElement).value);

    return {
      nativeType,
      startValue,
      endValue,
      handleInput,
      handleChange,
      handleStartInput,
      handleEndInput,
      handleStartChange,
      handleEndChange,
      onInputEvent,
      onChangeEvent,
      onStartInputEvent,
      onEndInputEvent,
      onStartChangeEvent,
      onEndChangeEvent
    };
  }
});
</script>

<template>
  <div>
    <label v-if="label" class="block text-sm font-medium text-[color:var(--efi-color-text,#333)] mb-1">{{
      label
    }}</label>
    <div
      role="radiogroup"
      :aria-describedby="ariaDescribedby"
      :class="stacked ? 'flex flex-col gap-2' : 'flex flex-row flex-wrap gap-4'"
    >
      <label
        v-for="(option, index) in options"
        :key="index"
        class="inline-flex items-center gap-2 text-[length:var(--efi-font-size,1rem)] leading-normal text-[color:var(--efi-color-text,#333)]"
      >
        <input
          :id="id ? `${id}_${index}` : undefined"
          type="radio"
          :name="name || id"
          :value="option.value"
          :checked="modelValue === option.value"
          :disabled="disabled || option.disabled"
          :required="required"
          :aria-invalid="errorMessage ? 'true' : undefined"
          class="m-0 h-4 w-4 shrink-0 text-blue-600 focus:ring-blue-500"
          :class="
            errorMessage
              ? 'border-[color:var(--efi-color-danger,#dc3545)]'
              : 'border-[color:var(--efi-color-border,#ced4da)]'
          "
          @change="handleChange(option.value)"
        />
        {{ optionText(option) }}
      </label>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { baseAdapterProps, baseAdapterEmits, createValueHandlers } from '../../../../composables/adapterHelpers';
import { optionText } from '../../../../utils/options';

export default defineComponent({
  name: 'TailwindRadioInput',

  props: {
    ...baseAdapterProps,
    modelValue: { type: [String, Number, Boolean], default: null },
    options: {
      type: Array as PropType<Array<{ value: unknown; text: string; disabled?: boolean }>>,
      default: () => []
    },
    stacked: { type: Boolean, default: true }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const { handleChange } = createValueHandlers(emit);

    return { handleChange, optionText };
  }
});
</script>

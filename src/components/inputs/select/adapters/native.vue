<template>
  <select
    :id="id"
    :value="modelValue"
    :disabled="disabled"
    :required="required"
    :multiple="multiple"
    :class="[sc('efi-control', 'efi-select-chevron'), { 'is-invalid': errorMessage }]"
    @change="handleChange"
  >
    <option v-for="option in normalizedOptions" :key="option.value" :value="option.value" :disabled="option.disabled">
      {{ option.text }}
    </option>
  </select>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import { useShellClasses } from '../../../../composables/useShellClasses';

type SelectOption = {
  value: string | number;
  text: string;
  disabled?: boolean;
};

export default defineComponent({
  name: 'NativeSelectInput',

  props: {
    id: String,
    modelValue: [String, Number, Array] as PropType<string | number | any[]>,
    options: {
      type: Array as PropType<SelectOption[]>,
      default: () => []
    },
    disabled: Boolean,
    required: Boolean,
    multiple: Boolean,
    errorMessage: String
  },

  setup() {
    const { sc } = useShellClasses();

    return { sc };
  },

  emits: ['update:modelValue', 'change'],

  computed: {
    normalizedOptions(): SelectOption[] {
      if (!this.options || !Array.isArray(this.options)) {
        return [];
      }

      return this.options.map(opt => {
        if (typeof opt === 'string' || typeof opt === 'number') {
          return { value: opt, text: String(opt) };
        }

        return {
          value: opt.value !== undefined ? opt.value : opt,
          text: opt.text || opt.label || String(opt.value || opt),
          disabled: opt.disabled || false
        };
      });
    }
  },

  methods: {
    handleChange(event: Event) {
      const select = event.target as HTMLSelectElement;

      if (this.multiple) {
        const selected = Array.from(select.selectedOptions).map(opt => opt.value);

        this.$emit('update:modelValue', selected);
        this.$emit('change', selected);
      } else {
        const value = select.value;

        this.$emit('update:modelValue', value);
        this.$emit('change', value);
      }
    }
  }
});
</script>

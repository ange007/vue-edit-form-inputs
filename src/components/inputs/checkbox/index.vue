<template>
  <component
    :is="adapterComponent"
    v-if="!choiceOptions && adapterComponent"
    :id="inputId"
    :aria-describedby="ariaDescribedby"
    :model-value="modelValue"
    :name="name"
    :disabled="disabled"
    :required="required"
    :error-message="errorMessage"
    :is-switch="isSwitch"
    :indeterminate="indeterminate"
    @update:modelValue="handleInput"
    @change="handleChange"
  />

  <input
    v-else-if="!choiceOptions"
    :id="inputId"
    :aria-describedby="ariaDescribedby"
    type="checkbox"
    class="efi-check-single"
    :name="name"
    :disabled="disabled"
    :required="required"
    :checked="isChecked"
    @change="handleNativeChange"
  />

  <div v-else class="checkbox-group" :class="{ inline, 'button-style': buttonStyle }">
    <div
      v-for="(option, index) in choiceOptions"
      :key="index"
      :class="sc('efi-check', { 'efi-check--inline': inline })"
    >
      <input
        :id="`${inputId}_${index}`"
        type="checkbox"
        :class="sc('efi-check__input')"
        :name="name"
        :value="option.value"
        :disabled="option.disabled"
        :checked="isOptionChecked(option.value)"
        @change="handleOptionChange(option.value, $event)"
      />
      <label :for="`${inputId}_${index}`" :class="sc('efi-check__label')">
        {{ optionText(option) }}
      </label>
    </div>
  </div>
</template>

<script lang="ts">
import { useShellClasses } from '../../../composables/useShellClasses';
import { defineComponent, type PropType } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { resolveAdapterComponent } from '../../../adapters/components';
import { optionText } from '../../../utils/options';

export default defineComponent({
  name: 'CheckboxInput',

  props: {
    ...baseInputProps,
    isSwitch: {
      type: Boolean,
      default: false
    },
    inline: {
      type: Boolean,
      default: false
    },
    buttonStyle: {
      type: Boolean,
      default: false
    },
    buttonVariant: {
      type: String,
      default: 'secondary'
    },
    items: {
      // Array of choices (multi-checkbox grid). Single checkbox if empty/undefined.
      type: Array,
      default: undefined
    },
    indeterminate: {
      type: Boolean,
      default: false
    }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],
  setup() {
    const { sc } = useShellClasses();

    return { sc, optionText };
  },

  data() {
    return {
      inputId: this.id || generateInputId()
    };
  },

  computed: {
    adapterComponent() {
      return resolveAdapterComponent('checkbox', this.adapter, null);
    },

    choiceOptions(): any[] | undefined {
      return Array.isArray(this.items) ? (this.items as any[]) : undefined;
    },

    isChecked() {
      if (Array.isArray(this.modelValue)) {
        return false;
      }

      return Boolean(this.modelValue);
    }
  },

  methods: {
    isOptionChecked(optionValue: any) {
      if (Array.isArray(this.modelValue)) {
        return this.modelValue.includes(optionValue);
      }

      return false;
    },

    handleInput(value: any) {
      this.$emit('update:modelValue', value);
    },

    handleChange(value: any) {
      this.$emit('change', value);
    },

    handleNativeChange(event: Event) {
      const checked = (event.target as HTMLInputElement).checked;

      this.$emit('update:modelValue', checked);
      this.$emit('change', checked);
    },

    handleOptionChange(optionValue: any, event: Event) {
      const target = event.target as HTMLInputElement;

      const current = Array.isArray(this.modelValue) ? this.modelValue : [];
      const newValue = [...current];

      if (target.checked) {
        if (!newValue.includes(optionValue)) {
          newValue.push(optionValue);
        }
      } else {
        const index = newValue.indexOf(optionValue);

        if (index > -1) {
          newValue.splice(index, 1);
        }
      }

      this.$emit('update:modelValue', newValue);
      this.$emit('change', newValue);
    }
  }
});
</script>

<style scoped>
.checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.checkbox-group.inline {
  flex-direction: row;
  flex-wrap: wrap;
}

.checkbox-group.button-style {
  gap: 0;
}

.checkbox-group.button-style :deep(.btn) {
  margin: 0;
  border-radius: 0;
}

.checkbox-group.button-style :deep(.btn:first-child) {
  border-start-start-radius: 0.25rem;
  border-end-start-radius: 0.25rem;
}

.checkbox-group.button-style :deep(.btn:last-child) {
  border-start-end-radius: 0.25rem;
  border-end-end-radius: 0.25rem;
}
</style>

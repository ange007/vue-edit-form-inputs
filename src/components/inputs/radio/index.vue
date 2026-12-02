<template>
  <component
    :is="adapterComponent"
    v-if="adapterComponent"
    :id="inputId"
    :model-value="modelValue"
    :options="items"
    :aria-describedby="ariaDescribedby"
    :name="groupName"
    :disabled="disabled"
    :required="required"
    :readonly="adapter === 'vuetify3' ? readonly : undefined"
    :error-message="errorMessage"
    :aria-readonly="readonly ? 'true' : undefined"
    v-bind="$attrs"
    @click.capture="onReadonlyClick"
    @update:modelValue="handleInput"
    @change="handleChange"
  />
  <div
    v-else
    class="radio-group"
    role="radiogroup"
    :aria-describedby="ariaDescribedby"
    :aria-readonly="readonly ? 'true' : undefined"
    @click.capture="onReadonlyClick"
  >
    <div v-for="(option, index) in items" :key="index" :class="sc('efi-check')">
      <input
        :id="`${inputId}_${index}`"
        type="radio"
        :class="sc('efi-check__input')"
        :name="groupName"
        :value="option.value"
        :disabled="disabled || option.disabled"
        :required="required"
        :checked="modelValue === option.value"
        :aria-invalid="errorMessage ? 'true' : undefined"
        @change="handleChange({ target: { value: option.value } })"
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

type RadioOption = { value: string | number | boolean; text: string; disabled?: boolean };

export default defineComponent({
  name: 'RadioInput',
  setup() {
    const { sc } = useShellClasses();

    return { sc, optionText };
  },

  props: {
    ...baseInputProps,
    // the form fills `name` with the field key when the schema has none; that key repeats across forms
    fieldKey: { type: String, default: undefined },
    items: {
      type: Array as PropType<RadioOption[]>,
      default: () => []
    }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  data() {
    return {
      inputId: this.id || generateInputId()
    };
  },

  computed: {
    // The radios of one field share this name (the browser's radio group: arrow keys, "1 of 3"). An explicit
    // schema `name` is the host's choice; otherwise the id, which is unique to the field within its form
    // (the key is not: two forms on a page with the same key would be one group).
    groupName(): string {
      return this.name && this.name !== this.fieldKey ? this.name : this.inputId;
    },

    adapterComponent() {
      return resolveAdapterComponent('radio', this.adapter, null);
    }
  },

  methods: {
    // A readonly field keeps its value and stays focusable and announced (`aria-readonly`): the click that
    // would toggle a native control is cancelled in the capture phase, and the handlers below ignore edits
    // from controls that cannot be cancelled (a select, a third-party component).
    onReadonlyClick(event: Event) {
      if (this.readonly) {
        event.preventDefault();
      }
    },

    handleInput(value: any) {
      if (this.readonly) {
        return;
      }

      this.$emit('update:modelValue', value);
    },

    handleChange(event: any) {
      if (this.readonly) {
        return;
      }

      const value = event.target?.value ?? event;

      this.$emit('update:modelValue', value);
      this.$emit('change', value);
    }
  }
});
</script>

<style scoped>
.radio-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
</style>

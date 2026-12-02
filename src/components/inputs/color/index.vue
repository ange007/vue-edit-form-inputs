<template>
  <component
    :is="adapterComponent"
    v-if="adapterComponent"
    :id="inputId"
    :aria-describedby="ariaDescribedby"
    :model-value="modelValue"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :error-message="errorMessage"
    @update:modelValue="handleInput"
    @change="handleChange"
  />
  <input
    v-else
    :id="inputId"
    :class="[sc('efi-control'), 'efi-color-native']"
    :aria-describedby="ariaDescribedby"
    type="color"
    :value="modelValue"
    :disabled="disabled"
    @input="handleInputEvent"
    @change="handleChangeEvent"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { resolveAdapterComponent } from '../../../adapters/components';
import { useShellClasses } from '../../../composables/useShellClasses';

export default defineComponent({
  name: 'ColorInput',
  props: {
    ...baseInputProps
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],
  setup() {
    const { sc } = useShellClasses();

    return { sc };
  },

  data() {
    return {
      inputId: this.id || generateInputId()
    };
  },

  computed: {
    adapterComponent() {
      return resolveAdapterComponent('color', this.adapter, null);
    }
  },

  methods: {
    handleInput(value: any) {
      this.$emit('update:modelValue', value);
    },
    handleChange(value: any) {
      this.$emit('change', value);
    },
    handleInputEvent(event: Event) {
      this.handleInput((event.target as HTMLInputElement).value);
    },
    handleChangeEvent(event: Event) {
      this.handleChange((event.target as HTMLInputElement).value);
    }
  }
});
</script>

<style scoped>
/* A swatch, not a full-width text-height box: the colour is the content. */
.efi-color-native.efi-color-native {
  width: 3.5rem;
  height: 2.375rem;
  padding: 0.25rem;
  cursor: pointer;
}
</style>

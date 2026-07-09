<template>
  <select
    v-model="localValue"
    :class="['language-selector', selectorClass]"
  >
    <option
      v-for="option in languageOptions"
      :key="option.value"
      :value="option.value"
    >
      {{ option.text }}
    </option>
  </select>
</template>

<script>
import { computed } from 'vue';

export default {
  name: 'LanguageSelector',

  props: {
    modelValue: {
      type: String,
      required: false,
      default: 'en'
    },
    options: {
      type: Array,
      default: () => [
        { value: 'en', text: 'EN' },
        { value: 'uk', text: 'UK' }
      ]
    },
    size: {
      type: String,
      default: 'md',
      validator: value => ['sm', 'md', 'lg'].includes(value)
    },
    position: {
      type: String,
      default: 'append',
      validator: value => ['prepend', 'append', 'top', 'bottom', 'none'].includes(value)
    }
  },

  emits: ['update:modelValue', 'input'],

  setup(props, { emit }) {
    const localValue = computed({
      get: () => props.modelValue,
      set: value => {
        emit('update:modelValue', value);
        emit('input', value); // Vue 2 v-model compat
      }
    });

    const languageOptions = computed(() => {
      return props.options.map(opt => {
        if (typeof opt === 'string') {
          return { value: opt, text: opt.toUpperCase() };
        }

        return opt;
      });
    });

    const selectorClass = computed(() => {
      return `language-selector-${props.size} language-selector-${props.position}`;
    });

    return {
      localValue,
      languageOptions,
      selectorClass
    };
  }
};
</script>

<style src="../../styles/language-selector.scss" lang="scss" scoped></style>

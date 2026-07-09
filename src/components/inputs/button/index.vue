<template>
  <div>
    <label v-if="label" class="form-label">{{ label }}</label>
    <div>
      <button
        v-if="!isToggleGroup"
        :class="[
          'btn',
          `btn-${variant}`,
          { 'btn-sm': size === 'sm' },
          { 'btn-lg': size === 'lg' },
          { 'rounded-pill': buttonStyle === 'pill' }
        ]"
        :disabled="disabled || loading"
        @click="$emit('update:modelValue', true)"
      >
        <span
          v-if="loading"
          class="spinner-border spinner-border-sm me-1"
          role="status"
          aria-hidden="true"
        ></span>
        <span v-else-if="icon" class="me-1">{{ icon }}</span>
        <slot>{{ loading ? loadingText : label }}</slot>
      </button>
      <div
        v-else
        class="btn-group"
        :class="{ 'btn-group-vertical': vertical }"
        role="group"
      >
        <button
          v-for="(button, idx) in toggleButtons"
          :key="idx"
          :class="[
            'btn',
            `btn-${button.variant || 'primary'}`,
            { 'btn-sm': size === 'sm' },
            { 'btn-lg': size === 'lg' },
            { 'rounded-pill': button.buttonStyle === 'pill' },
            { active: button.value }
          ]"
          @click="updateToggleButtons"
        >
          <span v-if="button.icon" class="me-1">{{ button.icon }}</span>
          {{ button.label }}
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';

type ButtonItem = {
  key: string;
  label: string;
  variant?: string;
  style?: string;
  icon?: string;
};

export default defineComponent({
  name: 'ButtonInput',

  props: {
    ...baseInputProps,
    type: { type: String, default: 'button' },
    variant: { type: String, default: 'primary' },
    buttonStyle: { type: String, default: 'default' },
    size: { type: String, default: 'sm' },
    link: { type: String, default: null },
    linkTarget: { type: String, default: null },
    icon: { type: String, default: null },
    vertical: { type: Boolean, default: false },
    loading: { type: Boolean, default: false },
    loadingText: { type: String, default: 'Loading...' },
    items: { type: Array, default: () => [] }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  data() {
    return {
      inputId: this.id || generateInputId(),
      toggleButtons: [],
      availableAdapters: {
        native: null
      }
    };
  },

  computed: {
    adapterComponent() {
      return null;
    },

    isToggleGroup() {
      return this.type === 'button-toggle-group';
    }
  },

  watch: {
    modelValue: {
      handler(newVal) {
        if (this.isToggleGroup && typeof newVal === 'object') {
          this.toggleButtons = this.items.map(item => ({
            ...item,
            value: newVal?.[item.key] ?? false
          }));
        }
      },
      immediate: true
    }
  },

  methods: {
    updateToggleButtons() {
      const result = {};

      this.toggleButtons.forEach(btn => {
        result[btn.key] = btn.value;
      });
      this.$emit('update:modelValue', result);
    }
  }
});
</script>

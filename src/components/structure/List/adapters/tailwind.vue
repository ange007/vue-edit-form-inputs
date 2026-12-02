<template>
  <button :type="type" :class="buttonClasses" :disabled="disabled" @click="$emit('click', $event)">
    <slot></slot>
  </button>
</template>

<script>
import { useShellClasses } from '../../../../composables/useShellClasses';

// The shell button classes carry the look (the --efi-* tokens: light, dark and any host reset); the scoped rule lays out the icon + text.
const VARIANT_CLASSES = {
  primary: 'efi-btn--primary',
  'outline-primary': 'efi-btn--outline-primary',
  secondary: 'efi-btn--outline-secondary',
  'outline-secondary': 'efi-btn--outline-secondary',
  danger: 'efi-btn--danger',
  'outline-danger': 'efi-btn--outline-danger',
  info: 'efi-btn--outline-info',
  'outline-info': 'efi-btn--outline-info'
};

export default {
  name: 'TailwindListButton',
  props: {
    type: {
      type: String,
      default: 'button'
    },
    variant: {
      type: String,
      default: 'default'
    },
    size: {
      type: String,
      default: 'md'
    },
    disabled: Boolean
  },
  emits: ['click'],
  setup() {
    return useShellClasses();
  },
  computed: {
    buttonClasses() {
      return [
        this.sc(
          'efi-list-btn',
          'efi-btn',
          VARIANT_CLASSES[this.variant] || 'efi-btn--outline-secondary',
          this.size === 'sm' && 'efi-btn--sm'
        ),
        this.disabled ? 'cursor-not-allowed' : 'cursor-pointer'
      ];
    }
  }
};
</script>

<style scoped>
/* icon + text on one line, whatever display the host's reset gives a button */
.efi-list-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
}
</style>

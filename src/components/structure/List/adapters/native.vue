<template>
  <button
    :type="type"
    :class="buttonClasses"
    :disabled="disabled"
    @click="$emit('click', $event)"
  >
    <slot></slot>
  </button>
</template>

<script>
export default {
  name: 'NativeListButton',
  props: {
    type: {
      type: String,
      default: 'button'
    },
    variant: {
      type: String,
      default: 'default' // default, primary, secondary, danger, info
    },
    size: {
      type: String,
      default: 'md' // sm, md, lg
    },
    disabled: Boolean,
    outline: Boolean
  },
  emits: ['click'],
  computed: {
    buttonClasses() {
      const classes = ['list-btn'];

      // Variant
      if (this.outline) {
        classes.push(`list-btn-outline-${this.variant}`);
      } else {
        classes.push(`list-btn-${this.variant}`);
      }

      // Size
      if (this.size !== 'md') {
        classes.push(`list-btn-${this.size}`);
      }

      return classes;
    }
  }
};
</script>

<style scoped>
/*
 * Base/default button uses the shared `--efi-*` token set (see gradient/
 * color-palette inputs for the same convention) — this is the one style here
 * that was a plain white box with zero dark-theme awareness, the highest-
 * priority fix. The saturated brand-color variants below (primary/danger/
 * info) are left as literal hex — they're deliberately distinct semantic
 * colors, not generic chrome, and stay legible on either theme as-is.
 */
.list-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  padding: 0.375rem 0.75rem;
  font-size: 0.875rem;
  font-family: inherit;
  line-height: 1.5;
  color: var(--efi-fg, #333);
  background-color: var(--efi-bg, #fff);
  border: 1px solid var(--efi-border, #ddd);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.list-btn:hover:not(:disabled) {
  background-color: var(--efi-surface, #f5f5f5);
  border-color: var(--efi-border, #bbb);
}

.list-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Variants */
.list-btn-primary {
  color: #fff;
  background-color: #0066cc;
  border-color: #0066cc;
}

.list-btn-primary:hover:not(:disabled) {
  background-color: #0052a3;
  border-color: #0052a3;
}

.list-btn-outline-primary {
  color: #0066cc;
  background-color: transparent;
  border-color: #0066cc;
}

.list-btn-outline-primary:hover:not(:disabled) {
  color: #fff;
  background-color: #0066cc;
}

.list-btn-secondary {
  color: var(--efi-muted, #666);
  background-color: var(--efi-surface, #f5f5f5);
  border-color: var(--efi-border, #999);
}

.list-btn-secondary:hover:not(:disabled) {
  color: var(--efi-fg, #333);
  background-color: var(--efi-border, #e5e5e5);
}

.list-btn-outline-secondary {
  color: var(--efi-muted, #666);
  background-color: transparent;
  border-color: var(--efi-border, #999);
}

.list-btn-outline-secondary:hover:not(:disabled) {
  color: var(--efi-fg, #333);
  background-color: var(--efi-surface, #f5f5f5);
}

.list-btn-info {
  color: #fff;
  background-color: #17a2b8;
  border-color: #17a2b8;
}

.list-btn-info:hover:not(:disabled) {
  background-color: #138496;
  border-color: #138496;
}

.list-btn-outline-info {
  color: #17a2b8;
  background-color: transparent;
  border-color: #17a2b8;
}

.list-btn-outline-info:hover:not(:disabled) {
  color: #fff;
  background-color: #17a2b8;
}

.list-btn-danger {
  color: #fff;
  background-color: #dc3545;
  border-color: #dc3545;
}

.list-btn-danger:hover:not(:disabled) {
  background-color: #c82333;
  border-color: #bd2130;
}

.list-btn-outline-danger {
  color: #dc3545;
  background-color: transparent;
  border-color: #dc3545;
}

.list-btn-outline-danger:hover:not(:disabled) {
  color: #fff;
  background-color: #dc3545;
}

/* Sizes */
.list-btn-sm {
  padding: 0.25rem 0.5rem;
  font-size: 0.8125rem;
}

.list-btn-lg {
  padding: 0.5rem 1rem;
  font-size: 1rem;
}
</style>

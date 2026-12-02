<template>
  <button :type="type" :class="buttonClasses" :disabled="disabled" @click="$emit('click', $event)">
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

      if (this.outline) {
        classes.push(`list-btn-outline-${this.variant}`);
      } else {
        classes.push(`list-btn-${this.variant}`);
      }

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
 * The default button uses the shared `--efi-*` tokens (dark-theme aware). The saturated brand variants
 * below stay literal hex: distinct semantic colours, legible on either theme.
 */
.list-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  padding: 0.375rem 0.75rem;
  font-size: var(--efi-font-size-sm, 0.875rem);
  font-family: inherit;
  line-height: 1.5;
  color: var(--efi-color-text, var(--efi-host-color-text, var(--efi-fg, #333)));
  background-color: var(--efi-color-surface, var(--efi-host-color-surface, var(--efi-bg, #fff)));
  border: 1px solid var(--efi-color-border, var(--efi-host-color-border, var(--efi-border, #ddd)));
  border-radius: var(--efi-radius, 4px);
  cursor: pointer;
  transition: all 0.15s ease;
}

.list-btn:hover:not(:disabled) {
  background-color: var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, var(--efi-surface, #f5f5f5)));
  border-color: var(--efi-color-border, var(--efi-host-color-border, var(--efi-border, #bbb)));
}

.list-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.list-btn-primary {
  color: var(--efi-color-on-primary, var(--efi-host-color-on-primary, #fff));
  background-color: var(--efi-color-primary, var(--efi-host-color-primary, #0066cc));
  border-color: var(--efi-color-primary, var(--efi-host-color-primary, #0066cc));
}

.list-btn-primary:hover:not(:disabled) {
  background-color: var(--efi-color-primary-hover, var(--efi-host-color-primary-hover, #0052a3));
  border-color: var(--efi-color-primary-hover, var(--efi-host-color-primary-hover, #0052a3));
}

.list-btn-outline-primary {
  color: var(--efi-color-primary, var(--efi-host-color-primary, #0066cc));
  background-color: transparent;
  border-color: var(--efi-color-primary, var(--efi-host-color-primary, #0066cc));
}

.list-btn-outline-primary:hover:not(:disabled) {
  color: var(--efi-color-on-primary, var(--efi-host-color-on-primary, #fff));
  background-color: var(--efi-color-primary, var(--efi-host-color-primary, #0066cc));
}

.list-btn-secondary {
  color: var(--efi-color-text-muted, var(--efi-host-color-text-muted, var(--efi-muted, #666)));
  background-color: var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, var(--efi-surface, #f5f5f5)));
  border-color: var(--efi-color-border, var(--efi-host-color-border, var(--efi-border, #999)));
}

.list-btn-secondary:hover:not(:disabled) {
  color: var(--efi-color-text, var(--efi-host-color-text, var(--efi-fg, #333)));
  background-color: var(--efi-color-border, var(--efi-host-color-border, var(--efi-border, #e5e5e5)));
}

.list-btn-outline-secondary {
  color: var(--efi-color-text-muted, var(--efi-host-color-text-muted, var(--efi-muted, #666)));
  background-color: transparent;
  border-color: var(--efi-color-border, var(--efi-host-color-border, var(--efi-border, #999)));
}

.list-btn-outline-secondary:hover:not(:disabled) {
  color: var(--efi-color-text, var(--efi-host-color-text, var(--efi-fg, #333)));
  background-color: var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, var(--efi-surface, #f5f5f5)));
}

.list-btn-info {
  color: var(--efi-color-on-primary, var(--efi-host-color-on-primary, #fff));
  background-color: var(--efi-color-info, var(--efi-host-color-info, #17a2b8));
  border-color: var(--efi-color-info, var(--efi-host-color-info, #17a2b8));
}

.list-btn-info:hover:not(:disabled) {
  background-color: var(--efi-color-info-hover, var(--efi-host-color-info-hover, #138496));
  border-color: var(--efi-color-info-hover, var(--efi-host-color-info-hover, #138496));
}

.list-btn-outline-info {
  color: var(--efi-color-info, var(--efi-host-color-info, #17a2b8));
  background-color: transparent;
  border-color: var(--efi-color-info, var(--efi-host-color-info, #17a2b8));
}

.list-btn-outline-info:hover:not(:disabled) {
  color: var(--efi-color-on-primary, var(--efi-host-color-on-primary, #fff));
  background-color: var(--efi-color-info, var(--efi-host-color-info, #17a2b8));
}

.list-btn-danger {
  color: var(--efi-color-on-primary, var(--efi-host-color-on-primary, #fff));
  background-color: var(--efi-color-danger, var(--efi-host-color-danger, #dc3545));
  border-color: var(--efi-color-danger, var(--efi-host-color-danger, #dc3545));
}

.list-btn-danger:hover:not(:disabled) {
  background-color: var(--efi-color-danger-hover, var(--efi-host-color-danger-hover, #c82333));
  border-color: var(--efi-color-danger-hover, var(--efi-host-color-danger-hover, #bd2130));
}

.list-btn-outline-danger {
  color: var(--efi-color-danger, var(--efi-host-color-danger, #dc3545));
  background-color: transparent;
  border-color: var(--efi-color-danger, var(--efi-host-color-danger, #dc3545));
}

.list-btn-outline-danger:hover:not(:disabled) {
  color: var(--efi-color-on-primary, var(--efi-host-color-on-primary, #fff));
  background-color: var(--efi-color-danger, var(--efi-host-color-danger, #dc3545));
}

.list-btn-sm {
  padding: 0.25rem 0.5rem;
  font-size: 0.8125rem;
}

.list-btn-lg {
  padding: 0.5rem 1rem;
  font-size: 1rem;
}
</style>

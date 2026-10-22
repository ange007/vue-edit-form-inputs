<template>
  <div
    class="btn-toggle-group"
    :class="{ 'btn-toggle-group--vertical': vertical }"
    role="group"
    :aria-label="label"
  >
    <button
      v-for="(btn, index) in buttons"
      :key="getButtonKey(btn, index)"
      type="button"
      class="btn-toggle"
      :class="[
        'btn-toggle--' + (btn.variant || variant),
        { 'btn-toggle--pressed': isPressed(btn.value) },
        { 'btn-toggle--pill': btn.style === 'pill' || shape === 'pill' },
        { 'btn-toggle--squared': btn.style === 'squared' || shape === 'squared' }
      ]"
      :disabled="disabled || btn.disabled"
      :aria-pressed="isPressed(btn.value)"
      @click="toggle(btn.value)"
    >
      <span v-if="btn.icon" class="btn-toggle-icon" :aria-hidden="true">
        <!-- Generic SVG slot — consumers may inject icon font via CSS -->
        <slot name="icon" :icon="btn.icon">
          <i :class="btn.icon"></i>
        </slot>
      </span>
      {{ btn.label }}
    </button>
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';

export interface ToggleButton {
  value: any;
  label?: string;
  icon?: string;
  variant?: string;
  style?: 'pill' | 'squared' | string;
  disabled?: boolean;
}

export default defineComponent({
  name: 'ButtonToggleGroupInput',

  props: {
    ...baseInputProps,
    buttons: {
      type: Array as PropType<ToggleButton[]>,
      default: () => []
    },
    /** When true — multi-select (modelValue is array). When false — single-select (modelValue is scalar). */
    multiple: {
      type: Boolean,
      default: false
    },
    vertical: {
      type: Boolean,
      default: false
    },
    variant: {
      type: String,
      default: 'primary'
    },
    /** Group-wide shape: 'pill' | 'squared' | '' (default rectangle). Renamed from `style` (reserved). */
    shape: {
      type: String,
      default: ''
    }
  },

  emits: ['update:modelValue', 'change', 'input'],

  data() {
    return {
      inputId: this.id || generateInputId()
    };
  },

  methods: {
    getButtonKey(btn: ToggleButton, index: number) {
      return btn.value !== undefined ? String(btn.value) : `btn_${index}`;
    },

    isPressed(value: any): boolean {
      if (this.multiple) {
        return Array.isArray(this.modelValue) && this.modelValue.includes(value);
      }

      return this.modelValue === value;
    },

    toggle(value: any) {
      if (this.disabled) {
return;
}

      let next: any;

      if (this.multiple) {
        const current = Array.isArray(this.modelValue) ? [...this.modelValue] : [];
        const idx = current.indexOf(value);

        if (idx >= 0) {
current.splice(idx, 1);
} else {
current.push(value);
}

        next = current;
      } else {
        // Single-select toggle: clicking the active button deselects it
        next = this.modelValue === value ? null : value;
      }

      this.$emit('update:modelValue', next);
      this.$emit('change', next);
      this.$emit('input', next);
    }
  }
});
</script>

<style scoped>
.btn-toggle-group {
  display: inline-flex;
  align-items: stretch;
  gap: 0;
}

.btn-toggle-group--vertical {
  flex-direction: column;
}

.btn-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.375rem 0.75rem;
  font-size: 0.875rem;
  font-family: inherit;
  line-height: 1.5;
  background: var(--btg-bg, #fff);
  color: var(--btg-color, #495057);
  border: 1px solid var(--btg-border, #ced4da);
  cursor: pointer;
  transition: all 0.15s;
}

.btn-toggle:not(:first-child) { border-left: 0; }
.btn-toggle:first-child { border-top-left-radius: 4px; border-bottom-left-radius: 4px; }
.btn-toggle:last-child { border-top-right-radius: 4px; border-bottom-right-radius: 4px; }

.btn-toggle-group--vertical .btn-toggle:not(:first-child) { border-left: 1px solid var(--btg-border, #ced4da); border-top: 0; }
.btn-toggle-group--vertical .btn-toggle:first-child { border-radius: 4px 4px 0 0; }
.btn-toggle-group--vertical .btn-toggle:last-child { border-radius: 0 0 4px 4px; }

.btn-toggle:hover:not(:disabled) {
  background: var(--btg-hover-bg, #f8f9fa);
}

.btn-toggle:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.btn-toggle--pressed,
.btn-toggle--primary.btn-toggle--pressed {
  background: var(--btg-primary, #0d6efd);
  color: var(--btg-active-color, #fff);
  border-color: var(--btg-primary, #0d6efd);
}

.btn-toggle--secondary.btn-toggle--pressed {
  background: var(--btg-secondary, #6c757d);
  border-color: var(--btg-secondary, #6c757d);
}

.btn-toggle--success.btn-toggle--pressed {
  background: var(--btg-success, #198754);
  border-color: var(--btg-success, #198754);
}

.btn-toggle--danger.btn-toggle--pressed {
  background: var(--btg-danger, #dc3545);
  border-color: var(--btg-danger, #dc3545);
}

.btn-toggle--pill { border-radius: 999px !important; }

.btn-toggle--pill:not(:first-child) { margin-left: -1px; }

.btn-toggle-icon { display: inline-flex; }
</style>

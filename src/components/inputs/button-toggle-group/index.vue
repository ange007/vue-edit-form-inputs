<template>
  <div
    class="btn-toggle-group"
    :class="{ 'btn-toggle-group--vertical': vertical }"
    role="group"
    :aria-label="label"
    :aria-describedby="ariaDescribedby"
    :aria-readonly="readonly ? 'true' : undefined"
  >
    <button
      v-for="(btn, index) in choices"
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
import { optionText } from '../../../utils/options';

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
    /** The choices, the same shape as select / radio / checkbox-group: { value, text | label, icon, disabled }. Used when `buttons` is empty. */
    items: {
      type: Array as PropType<any[]>,
      default: () => []
    },
    buttons: {
      type: Array as PropType<ToggleButton[]>,
      default: () => []
    },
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
    /** Group-wide shape: 'pill' | 'squared' | '' (default rectangle); `style` is reserved. */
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

  computed: {
    choices(): ToggleButton[] {
      if (this.buttons.length > 0 || this.items.length === 0) {
        return this.buttons;
      }

      return this.items.map((item: any) => ({
        ...(item !== null && typeof item === 'object' ? item : {}),
        value: item !== null && typeof item === 'object' ? item.value : item,
        label: optionText(item)
      }));
    }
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
      if (this.disabled || this.readonly) {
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
  font-size: var(--efi-font-size-sm, 0.875rem);
  font-family: inherit;
  line-height: 1.5;
  background: var(--btg-bg, var(--efi-color-surface, var(--efi-host-color-surface, #fff)));
  color: var(--btg-color, var(--efi-color-text, var(--efi-host-color-text, #495057)));
  border: 1px solid var(--btg-border, var(--efi-color-border, var(--efi-host-color-border, #ced4da)));
  cursor: pointer;
  transition: all 0.15s;
}

.btn-toggle:not(:first-child) {
  border-inline-start: 0;
}
.btn-toggle:first-child {
  border-start-start-radius: 4px;
  border-end-start-radius: 4px;
}
.btn-toggle:last-child {
  border-start-end-radius: 4px;
  border-end-end-radius: 4px;
}

.btn-toggle-group--vertical .btn-toggle:not(:first-child) {
  border-inline-start: 1px solid var(--btg-border, var(--efi-color-border, var(--efi-host-color-border, #ced4da)));
  border-top: 0;
}
.btn-toggle-group--vertical .btn-toggle:first-child {
  border-radius: 4px 4px 0 0;
}
.btn-toggle-group--vertical .btn-toggle:last-child {
  border-radius: 0 0 4px 4px;
}

.btn-toggle:hover:not(:disabled) {
  background: var(--btg-hover-bg, var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, #f8f9fa)));
}

.btn-toggle:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.btn-toggle--pressed,
.btn-toggle--primary.btn-toggle--pressed {
  background: var(--btg-primary, var(--efi-color-primary, var(--efi-host-color-primary, #0d6efd)));
  color: var(--btg-active-color, var(--efi-color-on-primary, var(--efi-host-color-on-primary, #fff)));
  border-color: var(--btg-primary, var(--efi-color-primary, var(--efi-host-color-primary, #0d6efd)));
}

.btn-toggle--secondary.btn-toggle--pressed {
  background: var(--btg-secondary, var(--efi-color-secondary, var(--efi-host-color-secondary, #6c757d)));
  border-color: var(--btg-secondary, var(--efi-color-border-strong, #6c757d));
}

.btn-toggle--success.btn-toggle--pressed {
  background: var(--btg-success, var(--efi-color-success, var(--efi-host-color-success, #198754)));
  border-color: var(--btg-success, var(--efi-color-success, var(--efi-host-color-success, #198754)));
}

.btn-toggle--danger.btn-toggle--pressed {
  background: var(--btg-danger, var(--efi-color-danger, var(--efi-host-color-danger, #dc3545)));
  border-color: var(--btg-danger, var(--efi-color-danger, var(--efi-host-color-danger, #dc3545)));
}

.btn-toggle--pill {
  border-radius: 999px !important;
}

.btn-toggle--pill:not(:first-child) {
  margin-inline-start: -1px;
}

.btn-toggle-icon {
  display: inline-flex;
}
</style>

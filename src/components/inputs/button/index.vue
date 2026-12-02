<template>
  <div>
    <label v-if="label" :class="sc('efi-label')">{{ label }}</label>
    <div>
      <button
        v-if="!isToggleGroup"
        :class="btnClasses(variant, buttonStyle === 'pill')"
        :disabled="disabled || loading"
        :aria-describedby="ariaDescribedby"
        @click="$emit('update:modelValue', true)"
      >
        <span
          v-if="loading"
          :class="sc('efi-spinner efi-spinner--sm efi-me-1')"
          role="status"
          aria-hidden="true"
        ></span>
        <span v-else-if="icon" :class="sc('efi-me-1')">{{ icon }}</span>
        <slot>{{ loading ? loadingText || i18n.t('button.loading') : caption }}</slot>
      </button>
      <div
        v-else
        :class="sc('efi-btn-group', { 'efi-btn-group--vertical': vertical })"
        role="group"
        :aria-describedby="ariaDescribedby"
      >
        <button
          v-for="(button, idx) in toggleButtons"
          :key="idx"
          :class="btnClasses(button.variant || 'primary', button.buttonStyle === 'pill', !!button.value)"
          @click="updateToggleButtons"
        >
          <span v-if="button.icon" :class="sc('efi-me-1')">{{ button.icon }}</span>
          {{ button.label }}
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { useShellClasses } from '../../../composables/useShellClasses';
import { defineComponent, type PropType } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { useUiI18n } from '../../../composables/useUiI18n';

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
    loadingText: { type: String, default: '' },
    // The caption: schema `text` (top level or options.text); without it the field's label.
    text: { type: String, default: '' },
    items: { type: Array, default: () => [] }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],
  setup() {
    const { sc, isBootstrap } = useShellClasses();
    const i18n = useUiI18n();

    return { sc, isBootstrap, i18n };
  },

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
    caption() {
      return this.text || this.label;
    },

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
    // `efi-btn` is what a host without Bootstrap gets; the Bootstrap classes (`btn`, `btn-<variant>`) go on
    // only there, since `btn` switches the `efi-btn` rules off.
    btnClasses(variant: string, pill: boolean, pressed = false) {
      return [
        this.sc('efi-btn', `efi-btn--${variant}`, `efi-btn-field--${variant}`),
        // `efi-btn--sm` is the shell's size (the Bootstrap twin `btn-sm`); `lg` has no shell twin, only `btn-lg` and the rule below
        this.size === 'sm' ? this.sc('efi-btn--sm') : '',
        {
          'btn-lg': this.isBootstrap && this.size === 'lg',
          'efi-btn-field--lg': this.size === 'lg',
          'rounded-pill efi-btn-field--pill': pill,
          'efi-btn-field--pressed': pressed,
          active: this.isBootstrap && pressed
        },
        this.isBootstrap ? `btn-${variant}` : ''
      ];
    },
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

<style scoped>
/* Variants the core stylesheet has no rule for, and the sizes and shapes. `:not(.btn)`: on Bootstrap, `btn-*` styles the button. */
.efi-btn-field--secondary:not(.btn),
.efi-btn-field--success:not(.btn),
.efi-btn-field--warning:not(.btn),
.efi-btn-field--info:not(.btn) {
  color: var(--efi-color-on-primary, var(--efi-host-color-on-primary, #fff));
}

.efi-btn-field--secondary:not(.btn) {
  background-color: var(--efi-color-secondary, var(--efi-host-color-secondary, #6c757d));
  border-color: var(--efi-color-secondary, var(--efi-host-color-secondary, #6c757d));
}

.efi-btn-field--success:not(.btn) {
  background-color: var(--efi-color-success, var(--efi-host-color-success, #198754));
  border-color: var(--efi-color-success, var(--efi-host-color-success, #198754));
}

.efi-btn-field--warning:not(.btn) {
  color: #000;
  background-color: var(--efi-color-warning, var(--efi-host-color-warning, #ffc107));
  border-color: var(--efi-color-warning, var(--efi-host-color-warning, #ffc107));
}

.efi-btn-field--info:not(.btn) {
  background-color: var(--efi-color-info, var(--efi-host-color-info, #0dcaf0));
  border-color: var(--efi-color-info, var(--efi-host-color-info, #0dcaf0));
}

.efi-btn-field--lg:not(.btn) {
  padding: 0.5rem 1rem;
  font-size: 1.25rem;
}

.efi-btn-field--pill {
  border-radius: 50rem;
}

.efi-btn-field--pressed:not(.btn) {
  box-shadow: inset 0 3px 6px rgba(0, 0, 0, 0.3);
  filter: brightness(0.9);
}
</style>

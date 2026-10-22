<template>
  <div
    class="ss-wrapper"
    :class="`ss-adapter-${adapterKey}`"
    role="combobox"
    :aria-expanded="String(open)"
    :aria-owns="listboxId"
    @keydown="onKeyDown"
    @focusout="onFocusOut"
  >
    <!-- Control trigger — mousedown.prevent stops focus-steal; input uses mousedown.stop to bypass this -->
    <!-- No adapter classes on div — themes inherited via adapterStyleProbe → CSS vars (works for any selector targeting <select>) -->
    <div
      ref="controlEl"
      class="ss-control"
      :class="{
        'ss-control--open': open,
        'ss-control--disabled': disabled,
        'is-invalid': !!errorMessage
      }"
      tabindex="-1"
      @mousedown.prevent="onControlMousedown"
    >
      <!-- Multi chips -->
      <span
        v-for="chip in selectedChips"
        :key="String(chip.value)"
        class="ss-chip"
      >
        {{ chip.text }}
        <button
          type="button"
          class="ss-chip-remove"
          :aria-label="i18n.t('selectSearch.removeChip', [chip.text])"
          @mousedown.prevent="removeChip(chip.value)"
        >×</button>
      </span>
      <!-- Single value label — explicit handler so clicking the text definitely opens dropdown -->
      <span
        v-if="!isMultiMode && selectedLabel && !open"
        class="ss-single-value"
        @mousedown.prevent.stop="openDropdown"
      >{{ selectedLabel }}</span>
      <!-- Static placeholder when no filter input AND no value (searchable=false case) -->
      <span
        v-if="!searchable && showStaticPlaceholder"
        class="ss-placeholder"
        @mousedown.prevent.stop="openDropdown"
      >{{ placeholder || '\xa0' }}</span>
      <!-- Filter input — mousedown.stop prevents control handler; natural focus works -->
      <input
        v-if="searchable"
        ref="filterEl"
        v-model="query"
        type="text"
        class="ss-filter"
        :placeholder="inputPlaceholder"
        :disabled="disabled"
        :aria-activedescendant="highlightedOptionId"
        :aria-controls="listboxId"
        @mousedown.stop="onFilterMousedown"
      />
      <!-- Clear button -->
      <button
        v-if="clearable && !isMultiMode && selectedLabel"
        type="button"
        class="ss-clear"
        :aria-label="i18n.t('selectSearch.clear')"
        @mousedown.prevent.stop="clearValue"
      >
        ×
      </button>
      <!-- Chevron indicator -->
      <span class="ss-chevron" aria-hidden="true">
        <svg
          width="10"
          height="6"
          viewBox="0 0 10 6"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M1 1l4 4 4-4"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </span>
    </div>
    <!-- Error message -->
    <div v-if="errorMessage" class="invalid-feedback d-block">{{ errorMessage }}</div>

    <!-- Listbox dropdown -->
    <ul
      v-show="open"
      :id="listboxId"
      role="listbox"
      class="ss-list"
    >
      <li v-if="filteredOptions.length === 0" class="ss-no-results">{{ noOptionsText || i18n.t('selectSearch.noOptions') }}</li>
      <li
        v-for="(opt, i) in filteredOptions"
        :id="`${listboxId}-opt-${i}`"
        :key="String(opt.value)"
        role="option"
        :aria-selected="isSelected(opt.value)"
        :class="{ 'ss-option': true, 'ss-option--highlighted': i === highlight, 'ss-option--selected': isSelected(opt.value) }"
        @mousedown.prevent="selectOption(opt)"
      >
        {{ opt.text }}
      </li>
    </ul>
  </div>
</template>

<script>
import { defineComponent } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { useUiI18n } from '../../../composables/useUiI18n';
import { applyAdapterStyleVars } from '../../../utils/adapterStyleProbe';

export default defineComponent({
  name: 'ComboboxInput',

  props: {
    ...baseInputProps,
    items: { type: Array, default: () => [] },
    multi: { type: Boolean, default: false },
    multiple: { type: Boolean, default: false },
    searchable: { type: Boolean, default: true },
    clearable: { type: Boolean, default: false },
    noOptionsText: { type: String, default: '' },
    currentLanguage: { type: String, default: null }
  },

  emits: ['update:modelValue', 'change', 'input'],

  setup() {
    return { i18n: useUiI18n() };
  },

  data() {
    return {
      inputId: this.id || generateInputId(),
      open: false,
      query: '',
      highlight: -1
    };
  },

  computed: {
    adapterKey() {
      const a = this.adapter || 'native';

      if (typeof a === 'string') {
        if (a.includes('bootstrap')) {
return 'bootstrap';
}

        if (a.includes('vuetify')) {
return 'vuetify';
}
      }

      return 'native';
    },

    /**
     * Class used ONLY for the hidden probe <select> (see adapterStyleProbe).
     * Probe inherits whatever the adapter/theme styles native <select> with —
     * including selectors like `select`, `select.form-control`, `.custom-select`, etc.
     * Computed styles propagate to .ss-control via --adapter-* CSS vars.
     */
    probeClassName() {
      if (this.adapterKey === 'bootstrap') {
return 'form-control';
}

      if (this.adapterKey === 'vuetify') {
return 'v-field__input';
}

      return '';
    },

    isMultiMode() {
      return this.multi || this.multiple;
    },

    listboxId() {
      return `${this.inputId}-listbox`;
    },

    highlightedOptionId() {
      if (this.highlight < 0 || !this.filteredOptions[this.highlight]) {
return undefined;
}

      return `${this.listboxId}-opt-${this.highlight}`;
    },

    normalizedOptions() {
      return (this.items || []).map(opt => {
        if (opt == null) {
return { value: '', text: '' };
}

        if (typeof opt === 'object' && 'value' in opt) {
          const rawText = opt.text != null ? opt.text : (opt.label != null ? opt.label : opt.value);

          return { value: opt.value, text: this.resolveLabel(rawText) };
        }

        return { value: opt, text: String(opt) };
      });
    },

    filteredOptions() {
      if (!this.searchable || !this.query) {
return this.normalizedOptions;
}

      const q = this.query.toLowerCase();

      return this.normalizedOptions.filter(opt => opt.text.toLowerCase().includes(q));
    },

    selectedChips() {
      if (!this.isMultiMode) {
return [];
}

      const values = Array.isArray(this.modelValue) ? this.modelValue : [];

      return values.map(v => {
        const opt = this.normalizedOptions.find(o => String(o.value) === String(v));

        return opt || { value: v, text: String(v) };
      });
    },

    selectedLabel() {
      if (this.isMultiMode) {
return '';
}

      if (this.modelValue == null || this.modelValue === '') {
return '';
}

      const opt = this.normalizedOptions.find(o => String(o.value) === String(this.modelValue));

      return opt ? opt.text : String(this.modelValue);
    },

    showStaticPlaceholder() {
      if (this.isMultiMode) {
return this.selectedChips.length === 0;
}

      return !this.selectedLabel;
    },

    inputPlaceholder() {
      if (this.isMultiMode && this.selectedChips.length > 0) {
return '';
}

      if (!this.isMultiMode && this.selectedLabel) {
return '';
}

      return this.placeholder || '';
    }
  },

  watch: {
    query() {
      this.highlight = this.filteredOptions.length > 0 ? 0 : -1;
    }
  },

  mounted() {
    // Inherit colors/borders from adapter's native <select> via probe.
    // Works for any selector — `select`, `select.form-control`, `.custom-select`, etc. —
    // because the probe IS a real <select>. Computed styles → --adapter-* CSS vars.
    applyAdapterStyleVars(this.$el, { tag: 'select', className: this.probeClassName });

    this._handleOutsideMousedown = e => {
      if (this.open && this.$el && !this.$el.contains(e.target)) {
        this.closeDropdown();
      }
    };

    document.addEventListener('mousedown', this._handleOutsideMousedown);
  },

  // Vue 2.7 calls `beforeDestroy`, Vue 3 calls `beforeUnmount`; each ignores the other's name, so
  // both are declared and both delegate to one method.
  beforeDestroy() {
    this.stopWatchingOutsideClicks();
  },

  beforeUnmount() {
    this.stopWatchingOutsideClicks();
  },

  methods: {
    stopWatchingOutsideClicks() {
      document.removeEventListener('mousedown', this._handleOutsideMousedown);
    },

    resolveLabel(raw) {
      if (raw != null && typeof raw === 'object') {
        const lang = this.currentLanguage;

        if (lang && raw[lang] != null) {
return String(raw[lang]);
}

        if (raw.en != null) {
return String(raw.en);
}

        const firstKey = Object.keys(raw)[0];

        return firstKey ? String(raw[firstKey]) : '';
      }

      return String(raw != null ? raw : '');
    },

    isSelected(value) {
      if (this.isMultiMode) {
        const values = Array.isArray(this.modelValue) ? this.modelValue : [];

        return values.some(v => String(v) === String(value));
      }

      return String(this.modelValue) === String(value);
    },

    openDropdown() {
      if (this.disabled) {
return;
}

      this.open = true;
      this.highlight = -1;
      this.$nextTick(() => {
        if (this.searchable) {
          this.$refs.filterEl && this.$refs.filterEl.focus();
        } else {
          // Focus the control div so :focus CSS (e.g. dark theme border-color) applies
          this.$refs.controlEl && this.$refs.controlEl.focus();
        }
      });
    },

    closeDropdown() {
      this.open = false;
      this.query = '';
      this.highlight = -1;
    },

    // Fires when user clicks the control area (not the input itself)
    onControlMousedown() {
      if (this.disabled) {
return;
}

      if (this.open) {
        // clicking control while open: keep open, re-focus filter
        if (this.searchable) {
          this.$nextTick(() => this.$refs.filterEl && this.$refs.filterEl.focus());
        }
      } else {
        this.openDropdown();
      }
    },

    // Fires when user clicks the filter input (mousedown.stop bypasses onControlMousedown)
    onFilterMousedown() {
      if (!this.open) {
        this.openDropdown();
      }
      // input gets natural focus via browser default (no prevent here)
    },

    selectOption(opt) {
      if (this.isMultiMode) {
        const values = Array.isArray(this.modelValue) ? [...this.modelValue] : [];
        const idx = values.findIndex(v => String(v) === String(opt.value));
        const newValues = idx >= 0 ? values.filter((_, i) => i !== idx) : [...values, opt.value];

        this.$emit('update:modelValue', newValues);
        this.$emit('change', newValues);
        this.$emit('input', newValues);
        this.query = '';
        if (this.searchable) {
          this.$nextTick(() => this.$refs.filterEl && this.$refs.filterEl.focus());
        }
      } else {
        this.$emit('update:modelValue', opt.value);
        this.$emit('change', opt.value);
        this.$emit('input', opt.value);
        this.closeDropdown();
      }
    },

    removeChip(value) {
      const values = Array.isArray(this.modelValue) ? [...this.modelValue] : [];
      const newValues = values.filter(v => String(v) !== String(value));

      this.$emit('update:modelValue', newValues);
      this.$emit('change', newValues);
      this.$emit('input', newValues);
    },

    clearValue() {
      this.$emit('update:modelValue', null);
      this.$emit('change', null);
      this.$emit('input', null);
    },

    onKeyDown(event) {
      if (!this.open) {
        if (['ArrowDown', 'ArrowUp', 'Enter'].includes(event.key)) {
          event.preventDefault();
          this.openDropdown();
        }

        return;
      }

      const len = this.filteredOptions.length;

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          this.highlight = len === 0 ? -1 : (this.highlight + 1) % len;
          break;
        case 'ArrowUp':
          event.preventDefault();
          this.highlight = len === 0 ? -1 : (this.highlight - 1 + len) % len;
          break;
        case 'Enter':
          event.preventDefault();
          if (this.highlight >= 0 && this.filteredOptions[this.highlight]) {
            this.selectOption(this.filteredOptions[this.highlight]);
          }

          break;
        case 'Escape':
          event.preventDefault();
          this.closeDropdown();
          break;
        case 'Backspace':
          if (this.isMultiMode && this.query === '') {
            const values = Array.isArray(this.modelValue) ? this.modelValue : [];

            if (values.length > 0) {
              const newValues = values.slice(0, -1);

              this.$emit('update:modelValue', newValues);
              this.$emit('change', newValues);
              this.$emit('input', newValues);
            }
          }

          break;
      }
    },

    onFocusOut(event) {
      // Close when focus leaves the entire widget (Tab key navigation)
      if (!this.$el.contains(event.relatedTarget)) {
        this.closeDropdown();
      }
    }
  }
});
</script>

<style scoped>
.ss-wrapper {
  position: relative;
  width: 100%;
}

/*
 * Single control rule — colors/borders/font come from --adapter-* CSS vars
 * set by adapterStyleProbe at mount. Fallbacks match Bootstrap defaults.
 * No adapter-specific class branches: probe reads the real <select> styles,
 * so dark themes and custom CSS apply automatically regardless of selector pattern.
 */
.ss-control {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  min-height: 2.375rem;
  cursor: pointer;
  padding: 0.25rem 1.75rem 0.25rem 0.5rem; /* right padding for chevron */
  box-sizing: border-box;
  border: 1px solid var(--adapter-border-color, #ced4da);
  border-radius: var(--adapter-border-radius, 0.375rem);
  background: var(--adapter-bg, #fff);
  color: var(--adapter-color, #212529);
  font-size: var(--adapter-font-size, 1rem);
  line-height: var(--adapter-line-height, 1.5);
  transition: border-color 0.15s, box-shadow 0.15s;
}

/* Hover only when not open and not disabled — exclude open so focus styles win */
.ss-control:hover:not(.ss-control--disabled):not(.ss-control--open) {
  border-color: var(--adapter-hover-border-color, var(--adapter-border-color, #ced4da));
  background: var(--adapter-hover-bg, var(--adapter-bg, #fff));
}

.ss-control--disabled {
  opacity: 0.65;
  cursor: not-allowed;
  pointer-events: none;
}

/* Focus / open state — adapter focus styles override defaults */
.ss-control--open {
  border-color: var(--adapter-focus-border-color, var(--ss-focus-border-color, #86b7fe));
  box-shadow: var(--adapter-focus-box-shadow, var(--ss-focus-shadow, 0 0 0 0.25rem rgba(13, 110, 253, 0.25)));
  background: var(--adapter-focus-bg, var(--adapter-bg, #fff));
  color: var(--adapter-focus-color, var(--adapter-color, #212529));
  outline: 0;
}

.ss-placeholder {
  flex: 1;
  color: var(--adapter-placeholder-color, #6c757d);
  opacity: 0.7;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ss-chevron {
  position: absolute;
  right: 0.625rem;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  pointer-events: none;
  color: currentColor;
  opacity: 0.6;
  transition: transform 0.15s;
}

.ss-control--open .ss-chevron {
  transform: translateY(-50%) rotate(180deg);
}

.ss-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: var(--ss-chip-bg, #0d6efd);
  color: var(--ss-chip-color, #fff);
  border-radius: 3px;
  padding: 1px 6px;
  font-size: 0.8em;
  line-height: 1.4;
}

.ss-chip-remove {
  background: none;
  border: none;
  color: var(--ss-chip-color, #fff);
  padding: 0;
  line-height: 1;
  cursor: pointer;
  font-size: 1em;
  opacity: 0.8;
}

.ss-chip-remove:hover { opacity: 1; }

.ss-single-value {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.5;
}

.ss-filter {
  border: none;
  outline: none;
  flex: 1;
  min-width: 60px;
  background: transparent;
  padding: 0;
  font-size: inherit;
  color: inherit;
  line-height: 1.5;
}

.ss-clear {
  background: none;
  border: none;
  color: var(--ss-clear-color, #6c757d);
  padding: 0 2px;
  cursor: pointer;
  line-height: 1;
  font-size: 1.1em;
  margin-left: auto;
  flex-shrink: 0;
}

.ss-clear:hover { color: var(--ss-clear-hover-color, #343a40); }

.ss-list {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  z-index: 1000;
  /* --adapter-bg/color are set by adapterStyleProbe.applyAdapterStyleVars() on mount */
  background: var(--ss-list-bg, var(--adapter-bg, #fff));
  color: var(--ss-list-color, var(--adapter-color, #212529));
  border: 1px solid var(--ss-list-border-color, var(--adapter-border-color, rgba(0, 0, 0, 0.15)));
  border-radius: var(--ss-list-border-radius, var(--adapter-border-radius, 0.375rem));
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  max-height: 240px;
  overflow-y: auto;
  margin-top: 2px;
  padding: 4px 0;
  list-style: none;
}

.ss-no-results {
  padding: 8px 12px;
  color: var(--ss-muted-color, var(--adapter-color, #6c757d));
  font-size: 0.875em;
}

.ss-option {
  padding: 6px 12px;
  cursor: pointer;
  user-select: none;
  color: var(--adapter-color, inherit);
}

.ss-option--highlighted { background: var(--ss-option-hover-bg, #e9ecef); }

.ss-option--selected {
  color: var(--ss-selected-color, #0d6efd);
  font-weight: 500;
}

.ss-option--highlighted.ss-option--selected {
  background: var(--ss-selected-hover-bg, #cfe2ff);
}
</style>

<template>
  <div
    class="ss-wrapper"
    :class="`ss-adapter-${adapterKey}`"
    :aria-owns="listboxId"
    @keydown="onKeyDown"
    @focusout="onFocusOut"
  >
    <!-- Control trigger — mousedown.prevent stops focus-steal; input uses mousedown.stop to bypass this -->
    <!-- No adapter classes on div — themes inherited via adapterStyleProbe → CSS vars (works for any selector targeting <select>) -->
    <div
      :id="inputId"
      ref="controlEl"
      class="ss-control"
      :aria-describedby="ariaDescribedby"
      role="combobox"
      :aria-expanded="String(open)"
      :aria-labelledby="labelledbyTarget"
      :aria-label="ariaLabelFallback"
      :class="{
        'efi-select-chevron': adapterKey !== 'vuetify',
        'ss-control--open': open,
        'ss-control--disabled': disabled,
        'is-invalid': !!errorMessage
      }"
      :tabindex="triggerTabindex"
      @mousedown.prevent="onControlMousedown"
    >
      <span v-for="chip in selectedChips" :key="String(chip.value)" class="ss-chip">
        {{ chip.text }}
        <button
          type="button"
          class="ss-chip-remove"
          :aria-label="i18n.t('selectSearch.removeChip', [chip.text])"
          @mousedown.prevent="removeChip(chip.value)"
        >
          ×
        </button>
      </span>
      <!-- Single value label — explicit handler so clicking the text definitely opens dropdown -->
      <span
        v-if="!isMultiMode && selectedLabel && !open"
        class="ss-single-value"
        @mousedown.prevent.stop="openDropdown"
        >{{ selectedLabel }}</span
      >
      <span v-if="!searchable && showStaticPlaceholder" class="ss-placeholder" @mousedown.prevent.stop="openDropdown">{{
        placeholder || '\xa0'
      }}</span>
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
      <button
        v-if="clearable && !isMultiMode && selectedLabel"
        type="button"
        class="ss-clear"
        :aria-label="i18n.t('selectSearch.clear')"
        @mousedown.prevent.stop="clearValue"
      >
        ×
      </button>
      <span class="ss-chevron" aria-hidden="true">
        <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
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
    <div v-if="errorMessage" :class="sc('efi-feedback')">{{ errorMessage }}</div>

    <ul v-show="open" :id="listboxId" role="listbox" class="ss-list" :aria-hidden="open ? 'false' : 'true'">
      <li v-if="filteredOptions.length === 0" class="ss-no-results">
        {{ noOptionsText || i18n.t('selectSearch.noOptions') }}
      </li>
      <li
        v-for="(opt, i) in filteredOptions"
        :id="`${listboxId}-opt-${i}`"
        :key="String(opt.value)"
        role="option"
        :aria-selected="isSelected(opt.value)"
        :class="{
          'ss-option': true,
          'ss-option--highlighted': i === highlight,
          'ss-option--selected': isSelected(opt.value)
        }"
        @mousedown.prevent="selectOption(opt)"
      >
        {{ opt.text }}
      </li>
    </ul>
  </div>
</template>

<script>
import { useShellClasses } from '../../../composables/useShellClasses';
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
    currentLanguage: { type: String, default: null },
    // id of the form's <label> element, so the trigger can point aria-labelledby at it
    labelId: { type: String, default: '' },
    // explicit aria-labelledby target; wins over labelId when both are supplied
    ariaLabelledby: { type: String, default: '' },
    // the items are already filtered by the server (optionsSource): do not filter them again here
    serverFilter: { type: Boolean, default: false }
  },

  emits: ['update:modelValue', 'change', 'input', 'search'],

  setup() {
    const { sc } = useShellClasses();

    return { sc, i18n: useUiI18n() };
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

        if (a.includes('tailwind')) {
          return 'tailwind';
        }
      }

      return 'native';
    },

    /** Class of the hidden probe <select> (see adapterStyleProbe); its computed styles reach .ss-control via --adapter-* CSS vars. */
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

    // Target for aria-labelledby on the trigger. null when no label id is known so the
    // attribute is omitted entirely (never rendered empty).
    labelledbyTarget() {
      return this.ariaLabelledby || this.labelId || null;
    },

    ariaLabelFallback() {
      if (this.labelledbyTarget) {
        return undefined;
      }

      return this.label || this.placeholder || undefined;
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
          const rawText = opt.text != null ? opt.text : opt.label != null ? opt.label : opt.value;

          return { value: opt.value, text: this.resolveLabel(rawText) };
        }

        return { value: opt, text: String(opt) };
      });
    },

    filteredOptions() {
      if (!this.searchable || !this.query || this.serverFilter) {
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
    },

    // Non-searchable selects keep the trigger as the single tab stop (tabindex 0);
    // searchable selects defer the tab stop to the filter input and take the
    // trigger out of tab order (tabindex -1).
    triggerTabindex() {
      return this.searchable ? -1 : 0;
    }
  },

  watch: {
    query(value) {
      this.$emit('search', value);
      this.highlight = this.filteredOptions.length > 0 ? 0 : -1;
    }
  },

  mounted() {
    // Inherit colors/borders from adapter's native <select> via probe.
    // Works for any selector — `select`, `select.form-control`, `.custom-select`, etc. —
    // because the probe IS a real <select>. Computed styles → --adapter-* CSS vars.
    // Only the Vuetify field has no plain-CSS twin to copy; the other adapters are matched in the stylesheet below
    // (tokens / Bootstrap's own variables), so the trigger looks like that adapter's <select> by construction.
    if (this.adapterKey === 'vuetify') {
      applyAdapterStyleVars(this.$el, { tag: 'select', className: this.probeClassName });
    }

    this._handleOutsideMousedown = e => {
      if (this.open && this.$el && !this.$el.contains(e.target)) {
        this.closeDropdown();
      }
    };

    document.addEventListener('mousedown', this._handleOutsideMousedown);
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

    onControlMousedown() {
      if (this.disabled) {
        return;
      }

      if (this.open) {
        if (this.searchable) {
          this.$nextTick(() => this.$refs.filterEl && this.$refs.filterEl.focus());
        }
      } else {
        this.openDropdown();
      }
    },

    onFilterMousedown() {
      if (!this.open) {
        this.openDropdown();
      }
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

    // The trigger (.ss-control) or the filter input count as "effective focus" of the
    // combobox. Child controls (.ss-chip-remove / .ss-clear are <button>s) do not:
    // their keys belong to the button (Enter activates it), not the combobox.
    // Anything else inside the control (chips, label, placeholder, chevron) or the
    // wrapper root itself counts as the trigger.
    isComboboxFocusTarget(el) {
      if (!el || el.tagName === 'BUTTON') {
        return false;
      }

      const control = this.$refs.controlEl;
      const filter = this.$refs.filterEl;

      return el === this.$el || el === control || el === filter || (control && control.contains(el));
    },

    refocusTrigger() {
      this.$nextTick(() => this.$refs.controlEl && this.$refs.controlEl.focus());
    },

    onKeyDown(event) {
      // Only the trigger or the filter input drive the listbox; a key from a child
      // button (chip remove / clear) is that control's own, so return untouched.
      if (!this.isComboboxFocusTarget(event.target)) {
        return;
      }

      const onTrigger = event.target === this.$refs.controlEl;

      if (!this.open) {
        // Space only opens from the trigger — in the filter input it must type a space.
        const opens = onTrigger ? ['ArrowDown', 'ArrowUp', 'Enter', ' '] : ['ArrowDown', 'ArrowUp', 'Enter'];

        if (opens.includes(event.key)) {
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
        case ' ':
          // From the filter input, Space is text entry — never preventDefault here.
          if (onTrigger) {
            event.preventDefault();
            if (this.highlight >= 0 && this.filteredOptions[this.highlight]) {
              this.selectOption(this.filteredOptions[this.highlight]);
            }
          }

          break;
        case 'Escape':
          event.preventDefault();
          this.closeDropdown();
          // Focus must come back to the trigger, not stay in the filter input.
          this.refocusTrigger();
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
  padding-block: 0.25rem;
  padding-inline: 0.75rem 2.25rem; /* end padding for the chevron */
  box-sizing: border-box;
  border: 1px solid var(--adapter-border-color, var(--efi-color-border, var(--efi-host-color-border, #ced4da)));
  border-radius: var(--adapter-border-radius, var(--efi-radius, 0.25rem));
  background-color: var(--adapter-bg, var(--efi-color-surface, var(--efi-host-color-surface, #fff)));
  color: var(--adapter-color, var(--efi-color-text, var(--efi-host-color-text, #212529)));
  font-size: var(--adapter-font-size, var(--efi-font-size, 1rem));
  line-height: var(--adapter-line-height, 1.5);
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}

/* Hover only when not open and not disabled — exclude open so focus styles win */
.ss-control:hover:not(.ss-control--disabled):not(.ss-control--open) {
  border-color: var(
    --adapter-hover-border-color,
    var(--adapter-border-color, var(--efi-color-border, var(--efi-host-color-border, #ced4da)))
  );
  background-color: var(
    --adapter-hover-bg,
    var(--adapter-bg, var(--efi-color-surface, var(--efi-host-color-surface, #fff)))
  );
}

.ss-control--disabled {
  background-color: var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, #e9ecef));
  opacity: 0.65;
  cursor: not-allowed;
  pointer-events: none;
}

.ss-control.is-invalid {
  border-color: var(--efi-color-danger, var(--efi-host-color-danger, #dc3545));
}

.ss-control.is-invalid.ss-control--open {
  box-shadow: 0 0 0 0.2rem var(--efi-color-danger-ring, var(--efi-host-color-danger-ring, rgba(220, 53, 69, 0.25)));
}

/* the same box as each adapter's own <select> */
.ss-adapter-bootstrap .ss-control {
  border: var(--bs-border-width, 1px) solid var(--adapter-border-color, var(--bs-border-color, #dee2e6));
  border-radius: var(--bs-border-radius, 0.375rem);
  background-color: var(--bs-body-bg, var(--efi-color-surface, var(--efi-host-color-surface, #fff)));
  color: var(--bs-body-color, var(--efi-color-text, var(--efi-host-color-text, #212529)));
}

.ss-adapter-bootstrap .ss-control.is-invalid {
  border-color: var(--bs-form-invalid-border-color, var(--efi-color-danger, var(--efi-host-color-danger, #dc3545)));
}

/* Vuetify's select is the filled variant: tinted field, underline only, triangle arrow */
.ss-adapter-vuetify .ss-control,
.ss-adapter-vuetify .ss-control:hover:not(.ss-control--disabled):not(.ss-control--open) {
  min-height: 56px;
  padding-inline: 16px 40px;
  border: 0;
  border-bottom: 1px solid var(--efi-color-border-strong, rgba(var(--v-border-color), var(--v-border-opacity)));
  border-radius: 4px 4px 0 0;
  background-color: var(--efi-color-hover, rgba(var(--v-theme-on-surface), 0.04));
  color: var(
    --efi-color-text,
    var(--efi-host-color-text, rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity)))
  );
  font-size: 1rem;
}

.ss-adapter-vuetify .ss-control--open {
  border-bottom: 2px solid var(--efi-color-primary, var(--efi-host-color-primary, rgb(var(--v-theme-primary))));
  box-shadow: none;
}

.ss-adapter-vuetify .ss-control.is-invalid {
  border-bottom: 2px solid var(--efi-color-danger, var(--efi-host-color-danger, rgb(var(--v-theme-error))));
}

.ss-adapter-vuetify .ss-chevron {
  inset-inline-end: 20px;
}

.ss-adapter-vuetify .ss-chevron svg {
  display: none;
}

.ss-adapter-vuetify .ss-chevron::after {
  content: '';
  border-inline: 5px solid transparent;
  border-top: 5px solid currentColor;
}

.ss-adapter-tailwind .ss-control {
  font-size: 0.875rem;
  line-height: 1.25rem;
  border-radius: 0.375rem;
  box-shadow: 0 1px 2px 0 var(--efi-color-shadow, rgba(0, 0, 0, 0.05));
}

.ss-control--open {
  border-color: var(
    --adapter-focus-border-color,
    var(--ss-focus-border-color, var(--efi-color-focus, var(--efi-host-color-focus, #86b7fe)))
  );
  box-shadow: var(
    --adapter-focus-box-shadow,
    var(
      --ss-focus-shadow,
      0 0 0 0.25rem var(--efi-color-focus-ring, var(--efi-host-color-focus-ring, rgba(13, 110, 253, 0.25)))
    )
  );
  background-color: var(
    --adapter-focus-bg,
    var(--adapter-bg, var(--efi-color-surface, var(--efi-host-color-surface, #fff)))
  );
  color: var(--adapter-focus-color, var(--adapter-color, var(--efi-color-text, var(--efi-host-color-text, #212529))));
  outline: 0;
}

.ss-placeholder {
  flex: 1;
  color: var(--adapter-placeholder-color, var(--efi-color-text-muted, var(--efi-host-color-text-muted, #6c757d)));
  opacity: 0.7;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ss-chevron {
  display: none; /* the trigger draws the shared select chevron as a background image; Vuetify keeps this arrow */
  position: absolute;
  inset-inline-end: 0.625rem;
  top: 50%;
  transform: translateY(-50%);
  align-items: center;
  pointer-events: none;
  color: currentColor;
  opacity: 0.6;
  transition: transform 0.15s;
}

.ss-adapter-vuetify .ss-chevron {
  display: inline-flex;
}

.ss-control--open .ss-chevron {
  transform: translateY(-50%) rotate(180deg);
}

.ss-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: var(--ss-chip-bg, var(--efi-color-primary, var(--efi-host-color-primary, #0d6efd)));
  color: var(--ss-chip-color, var(--efi-color-on-primary, var(--efi-host-color-on-primary, #fff)));
  border-radius: var(--efi-radius, 3px);
  padding: 1px 6px;
  font-size: 0.8em;
  line-height: 1.4;
}

.ss-chip-remove {
  background: none;
  border: none;
  color: var(--ss-chip-color, var(--efi-color-on-primary, var(--efi-host-color-on-primary, #fff)));
  padding: 0;
  line-height: 1;
  cursor: pointer;
  font-size: 1em;
  opacity: 0.8;
}

.ss-chip-remove:hover {
  opacity: 1;
}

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
  color: var(--ss-clear-color, var(--efi-color-text-muted, var(--efi-host-color-text-muted, #6c757d)));
  padding: 0 2px;
  cursor: pointer;
  line-height: 1;
  font-size: 1.1em;
  margin-inline-start: auto;
  flex-shrink: 0;
}

.ss-clear:hover {
  color: var(--ss-clear-hover-color, var(--efi-color-text, var(--efi-host-color-text, #343a40)));
}

.ss-list {
  position: absolute;
  top: 100%;
  inset-inline-start: 0;
  inset-inline-end: 0;
  z-index: 1000;
  background: var(--ss-list-bg, var(--adapter-bg, var(--efi-color-surface, var(--efi-host-color-surface, #fff))));
  color: var(--ss-list-color, var(--adapter-color, var(--efi-color-text, var(--efi-host-color-text, #212529))));
  border: 1px solid
    var(
      --ss-list-border-color,
      var(--adapter-border-color, var(--efi-color-border, var(--efi-host-color-border, rgba(0, 0, 0, 0.15))))
    );
  border-radius: var(--ss-list-border-radius, var(--adapter-border-radius, 0.375rem));
  box-shadow: 0 4px 12px var(--efi-color-shadow, rgba(0, 0, 0, 0.1));
  max-height: 240px;
  overflow-y: auto;
  margin-top: 2px;
  padding: 4px 0;
  list-style: none;
}

.ss-no-results {
  padding: 8px 12px;
  color: var(
    --ss-muted-color,
    var(--adapter-color, var(--efi-color-text-muted, var(--efi-host-color-text-muted, #6c757d)))
  );
  font-size: var(--efi-font-size-sm, 0.875em);
}

.ss-option {
  padding: 6px 12px;
  cursor: pointer;
  user-select: none;
  color: var(--adapter-color, inherit);
}

.ss-option--highlighted {
  background: var(--ss-option-hover-bg, var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, #e9ecef)));
}

.ss-option--selected {
  color: var(--ss-selected-color, var(--efi-color-primary, var(--efi-host-color-primary, #0d6efd)));
  font-weight: 500;
}

.ss-option--highlighted.ss-option--selected {
  background: var(--ss-selected-hover-bg, var(--efi-color-primary-soft, var(--efi-host-color-primary-soft, #cfe2ff)));
}
</style>

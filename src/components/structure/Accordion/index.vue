<template>
  <div class="accordion-wrapper" :class="{ 'accordion-wrapper--flush': flush }">
    <h6 v-if="label" class="accordion-label">{{ label }}</h6>
    <div class="accordion">
      <div v-for="(item, index) in items" :key="getItemKey(item, index)" class="accordion-item">
        <button
          :id="`accordion-header-${tabId}-${index}`"
          type="button"
          class="accordion-header"
          :class="{ 'accordion-header--open': isOpen(index) }"
          :aria-expanded="isOpen(index)"
          :aria-controls="`accordion-body-${tabId}-${index}`"
          :disabled="isDisabled"
          @click="toggleItem(index)"
          @keydown="onHeaderKeydown($event, index)"
        >
          <span class="accordion-title">{{ getItemLabel(item, index) }}</span>
          <span class="accordion-icon" :class="{ 'accordion-icon--rotated': isOpen(index) }" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <path
                d="M7.247 11.14l-4.796-5.481C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z"
              />
            </svg>
          </span>
        </button>
        <div
          v-show="isOpen(index)"
          :id="`accordion-body-${tabId}-${index}`"
          class="accordion-body"
          role="region"
          :aria-labelledby="`accordion-header-${tabId}-${index}`"
        >
          <edit-form-inputs
            v-if="hasItemInputs(item)"
            :model-value="currentData"
            :schema="getItemInputs(item)"
            :options="nestedOptions"
            :all-form-data="allFormData"
            :deep-level="deepLevel + 1"
            :request-params="requestParams"
            :ui-adapter="uiAdapter"
            @update:modelValue="onNestedUpdate"
            @update:data="onNestedUpdate"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { NestedEditFormInputs } from '../../../utils/nestedForm';
import { isEqual } from '../../../utils/object';
import { createLoggerFromOptions } from '../../../utils/Logger';
import { instanceId } from '../../../utils/uniqueId';

export default {
  name: 'Accordion',

  components: {
    // SSR-safety: unwrap `.default` (see SwitchSection.vue for full rationale).
    // `defineAsyncComponent` is not optional in Vue 3 — a component registered as a
    // bare function is a FUNCTIONAL component there, and the promise it returns is
    // rendered as the text "[object Promise]".
    EditFormInputs: NestedEditFormInputs
  },

  props: {
    modelValue: { type: [Array, Object], default: null },
    value: { type: [Array, Object], default: () => ({}) },
    input: { type: Object, required: true },
    allFormData: { type: Object, default: () => ({}) },
    deepLevel: { type: Number, default: 0 },
    index: { type: Number, default: 0 },
    options: { type: Object, default: () => ({}) },
    requestParams: { type: Object, default: () => ({}) },
    uiAdapter: { type: [String, Object], default: null }
  },

  emits: ['update:modelValue', 'update:value', 'update:data', 'input'],

  data() {
    const initialData = this.getInitialValue({});
    const schema = this.input?.toObject?.() ?? this.input;
    const items = (schema && (schema.inputs || schema.items)) || [];
    const multiple = !!this.input?.getOption?.('multiple', false);
    const openFirst = !!this.input?.getOption?.('openFirst', false);
    const defaults = [];

    items.forEach((item, idx) => {
      if (item && item.defaultOpen) {
        defaults.push(idx);
      }
    });
    if (defaults.length === 0 && items.length > 0 && openFirst) {
      defaults.push(0);
    }

    return {
      logger: createLoggerFromOptions({ logging: this.options.logging }),
      currentData: { ...initialData },
      openIndices: multiple ? defaults : defaults.slice(0, 1),
      // Unique id for ARIA attribute coupling
      tabId: instanceId('acc')
    };
  },

  computed: {
    inputLabel() {
      return this.input?.getLabel?.() ?? this.input?.label ?? '';
    },
    label() {
      return this.inputLabel;
    },
    items() {
      const schema = this.input?.toObject?.() ?? this.input;

      return schema.inputs || schema.items || [];
    },
    multiple() {
      return this.input?.getOption?.('multiple', false) ?? false;
    },
    flush() {
      return this.input?.getOption?.('flush', false) ?? false;
    },
    isDisabled() {
      return this.input?.isDisabled?.() || this.input?.disabled || false;
    },
    nestedOptions() {
      return { isFlatten: this.options.isFlatten, ...this.options };
    }
  },

  watch: {
    modelValue: {
      handler(v) {
        if (v && typeof v === 'object' && !isEqual(v, this.currentData)) {
          this.currentData = { ...v };
        }
      },
      deep: true
    }
  },

  methods: {
    getInitialValue(fallback = {}) {
      if (this.modelValue != null && typeof this.modelValue === 'object') {
        return this.modelValue;
      }

      if (this.value != null && typeof this.value === 'object') {
        return this.value;
      }

      return fallback;
    },

    getItemKey(item, index) {
      return item?.key ?? `acc_${index}`;
    },

    getItemLabel(item, index) {
      return item?.label ?? `Item ${index + 1}`;
    },

    getItemInputs(item) {
      return Array.isArray(item?.inputs) ? item.inputs : [];
    },

    hasItemInputs(item) {
      return this.getItemInputs(item).length > 0;
    },

    isOpen(index) {
      return this.openIndices.includes(index);
    },

    toggleItem(index) {
      if (this.isDisabled) {
        return;
      }

      const idx = this.openIndices.indexOf(index);

      if (this.multiple) {
        if (idx >= 0) {
          this.openIndices.splice(idx, 1);
        } else {
          this.openIndices.push(index);
        }
      } else {
        this.openIndices = idx >= 0 ? [] : [index];
      }
    },

    /** Header keyboard navigation: Up/Down cycle, Home/End jump, Escape collapses the current one. */
    onHeaderKeydown(event, index) {
      const total = this.items.length;
      let target = -1;

      switch (event.key) {
        case 'ArrowUp':
          target = (index - 1 + total) % total;
          break;
        case 'ArrowDown':
          target = (index + 1) % total;
          break;
        case 'Home':
          target = 0;
          break;
        case 'End':
          target = total - 1;
          break;
        case 'Escape':
          if (this.openIndices.includes(index)) {
            this.openIndices = this.openIndices.filter(i => i !== index);
            event.preventDefault();
          }

          return;
        default:
          return;
      }

      event.preventDefault();
      this.$nextTick(() => {
        const el = document.getElementById(`accordion-header-${this.tabId}-${target}`);

        if (el) {
          el.focus();
        }
      });
    },

    onNestedUpdate(data) {
      this.currentData = { ...this.currentData, ...data };
      const key = this.input?.getKey?.() ?? '';
      const payload = key ? { [key]: { ...this.currentData } } : { ...this.currentData };

      this.$emit('update:modelValue', payload);
      this.$emit('update:value', payload);
      this.$emit('update:data', payload);
      this.$emit('input', payload);
    }
  }
};
</script>

<style scoped>
.accordion-wrapper {
  width: 100%;
}

.accordion-label {
  font-weight: 500;
  margin: 0 0 0.5rem 0;
  font-size: 0.95rem;
}

.accordion {
  border: 1px solid var(--accordion-border, var(--efi-color-border, var(--efi-host-color-border, #dee2e6)));
  border-radius: var(--efi-radius, 4px);
  /* No overflow:hidden — would clip child popovers/selects.
     Rounded corners handled per first/last accordion-item header below. */
}

.accordion-item:first-child > .accordion-header {
  border-start-start-radius: 4px;
  border-start-end-radius: 4px;
}

.accordion-item:last-child > .accordion-header,
.accordion-item:last-child > .accordion-body {
  border-end-start-radius: 4px;
  border-end-end-radius: 4px;
}

.accordion-wrapper--flush .accordion {
  border-inline-start: 0;
  border-inline-end: 0;
  border-radius: 0;
}

.accordion-item + .accordion-item {
  border-top: 1px solid var(--accordion-border, var(--efi-color-border, var(--efi-host-color-border, #dee2e6)));
}

.accordion-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 0.75rem 1rem;
  background: var(--accordion-header-bg, var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, #f8f9fa)));
  color: inherit;
  font-family: inherit;
  font-weight: 500;
  text-align: start;
  border: 0;
  border-radius: 0;
  cursor: pointer;
  transition: background-color 0.15s;
}

.accordion-header:hover:not(:disabled) {
  background: var(
    --accordion-header-hover-bg,
    var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, #e9ecef))
  );
}

.accordion-header:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.accordion-header--open {
  background: var(--accordion-header-open-bg, var(--efi-color-surface, var(--efi-host-color-surface, #fff)));
  border-bottom: 1px solid var(--accordion-border, var(--efi-color-border, var(--efi-host-color-border, #dee2e6)));
}

.accordion-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.accordion-icon {
  flex-shrink: 0;
  margin-inline-start: 0.5rem;
  display: inline-flex;
  transition: transform 0.2s ease;
}

.accordion-icon--rotated {
  transform: rotate(180deg);
}

.accordion-body {
  padding: 1rem;
  background: var(--accordion-body-bg, var(--efi-color-surface, var(--efi-host-color-surface, #fff)));
}
</style>

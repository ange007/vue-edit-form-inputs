<template>
  <div class="switch-section-wrapper">
    <div :class="sc('switch-control efi-mb-3')">
      <div :class="sc('efi-check efi-switch')">
        <input
          :id="switchId"
          v-model="isEnabled"
          :class="sc('efi-check__input')"
          type="checkbox"
          :disabled="isDisabled"
          @change="onSwitchChange"
        />
        <label :for="switchId" :class="sc('efi-check__label')">
          {{ switchLabel }}
        </label>
        <span v-if="showDescription && switchDescription" :class="sc('efi-muted efi-ms-2')">
          {{ switchDescription }}
        </span>
      </div>
    </div>

    <div v-if="shouldShowSection" class="switch-section-content" :class="sectionClasses">
      <div v-if="useCardStyling" :class="sc('efi-card')">
        <div v-if="hasContentLabel" :class="sc('efi-card__header')">
          <h6 :class="sc('efi-mb-0')">{{ contentLabel }}</h6>
        </div>
        <div :class="sc('efi-card__body')">
          <edit-form-inputs
            v-if="hasNestedInputs"
            :model-value="currentData"
            :schema="nestedInputs"
            :options="nestedOptions"
            :all-form-data="allFormData"
            :deep-level="deepLevel + 1"
            :request-params="requestParams"
            :ui-adapter="uiAdapter"
            @update:model-value="onNestedUpdate"
            @update:data="onNestedUpdate"
          />
        </div>
      </div>

      <div v-else>
        <div v-if="hasContentLabel" :class="sc('section-header efi-mb-3')">
          <h6 class="section-title">{{ contentLabel }}</h6>
        </div>
        <div class="section-content">
          <edit-form-inputs
            v-if="hasNestedInputs"
            :model-value="currentData"
            :schema="nestedInputs"
            :options="nestedOptions"
            :all-form-data="allFormData"
            :deep-level="deepLevel + 1"
            :request-params="requestParams"
            :ui-adapter="uiAdapter"
            @update:model-value="onNestedUpdate"
            @update:data="onNestedUpdate"
          />
        </div>
      </div>
    </div>

    <div v-else-if="hasAlternativeContent" class="alternative-content">
      <div :class="sc('efi-alert efi-alert--info')">
        <div :class="sc('efi-flex efi-flex--center')">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" :class="sc('efi-me-2')">
            <path
              d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2z"
            />
          </svg>
          <span>{{ alternativeText }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { useShellClasses } from '../../composables/useShellClasses';
import { NestedEditFormInputs } from '../../utils/nestedForm';
import { createLoggerFromOptions } from '../../utils/Logger'; // TODO: Remove if not used elsewhere
import { useBaseStructure } from '../../composables/useBaseStructure';
import { evaluateCondition } from '../../utils/conditionEval';

export default {
  name: 'SwitchSection',

  components: {
    // SSR-safety: unwrap `.default` ourselves — vue-server-renderer's async
    // component resolver doesn't recognize Rollup's spec-compliant (frozen)
    // ES module namespace object (it only checks the legacy `__esModule`
    // flag, never `Symbol.toStringTag`), so without this it crashes with
    // "Cannot add property _Ctor, object is not extensible".
    //
    // `defineAsyncComponent` is not optional in Vue 3 — a component registered as a
    // bare function is a FUNCTIONAL component there, and the promise it returns is
    // rendered as the text "[object Promise]".
    EditFormInputs: NestedEditFormInputs
  },

  props: {
    modelValue: {
      type: [Array, Object],
      default: null
    },
    value: {
      type: [Array, Object],
      default: () => ({})
    },
    input: {
      type: Object,
      required: true
    },
    allFormData: {
      type: Object,
      default: () => ({})
    },
    deepLevel: {
      type: Number,
      default: 0
    },
    index: {
      type: Number,
      default: 0
    },
    options: {
      type: Object,
      default: () => ({})
    },
    requestParams: {
      type: Object,
      default: () => ({})
    },
    uiAdapter: {
      type: [String, Object],
      default: null
    }
  },

  emits: ['update:modelValue', 'update:value', 'update:data'],

  // No options object: SwitchSection keeps the strict `options.useClearKey === true`
  // reading, unlike Tabs (`clearKeyWhenFlattened: true`).
  setup(props, { emit }) {
    const { sc } = useShellClasses();

    return { ...useBaseStructure(props, emit), sc };
  },

  data() {
    return {
      logger: createLoggerFromOptions({ logging: this.options.logging }), // TODO: Remove if log() not used in this component
      currentData: this.getInitialValue({}),
      isEnabled: false
    };
  },

  computed: {
    switchId() {
      const key = this.input.getKey ? this.input.getKey() : `switch_${this.index}`;

      return `switch_${key}_${this.index}`;
    },

    switchLabel() {
      return this.input.getLabel ? this.input.getLabel() : this.t('switchSection', 'enable');
    },

    switchDescription() {
      return this.input.getOption ? this.input.getOption('description') : '';
    },

    showDescription() {
      return this.input.getOption ? this.input.getOption('showDescription') !== false : true;
    },

    contentLabel() {
      return this.input.getOption ? this.input.getOption('contentLabel') : '';
    },

    hasContentLabel() {
      return this.contentLabel && this.contentLabel.trim() !== '';
    },

    nestedInputs() {
      const schema = this.input.toObject ? this.input.toObject() : this.input;

      return schema.inputs || [];
    },

    hasNestedInputs() {
      return Array.isArray(this.nestedInputs) && this.nestedInputs.length > 0;
    },

    useCardStyling() {
      return this.input.getOption ? this.input.getOption('useCardStyling') !== false : true;
    },

    defaultEnabled() {
      return this.input.getOption ? this.input.getOption('defaultEnabled') === true : false;
    },

    conditionalField() {
      return this.input.getOption ? this.input.getOption('conditionalField') : null;
    },

    conditionalValue() {
      return this.input.getOption ? this.input.getOption('conditionalValue') : null;
    },

    conditionalOperator() {
      return this.input.getOption ? this.input.getOption('conditionalOperator') || 'equals' : 'equals';
    },

    alternativeText() {
      const fallback = this.t('switchSection', 'disabledText');

      return this.input.getOption ? this.input.getOption('alternativeText') || fallback : fallback;
    },

    hasAlternativeContent() {
      return this.input.getOption ? this.input.getOption('showAlternativeContent') === true : false;
    },

    shouldShowSection() {
      if (this.conditionalField && this.conditionalValue !== null) {
        return this.checkConditionalValue();
      }

      return this.isEnabled;
    },

    sectionClasses() {
      const classes = ['switch-section-animated'];

      if (this.input.getOption && this.input.getOption('sectionClass')) {
        classes.push(this.input.getOption('sectionClass'));
      }

      return classes;
    }
  },

  watch: {
    modelValue: {
      handler(newValue) {
        if (newValue && typeof newValue === 'object') {
          if (newValue.enabled !== undefined) {
            this.isEnabled = newValue.enabled;
          }

          if (newValue.data !== undefined) {
            this.currentData = { ...newValue.data };
          }
        }
      },
      deep: true,
      immediate: true
    },

    value: {
      handler(newValue) {
        if (!this.modelValue && newValue && typeof newValue === 'object') {
          if (newValue.enabled !== undefined) {
            this.isEnabled = newValue.enabled;
          }

          if (newValue.data !== undefined) {
            this.currentData = { ...newValue.data };
          }
        }
      },
      deep: true,
      immediate: true
    },

    conditionalField: {
      handler() {
        if (this.conditionalField && this.input.getParentBuilder) {
          const parentBuilder = this.input.getParentBuilder();
          const targetInput = parentBuilder.findInputByKey ? parentBuilder.findInputByKey(this.conditionalField) : null;

          if (targetInput && targetInput.onChange) {
            targetInput.onChange(() => {
              this.isEnabled = this.shouldShowSection;
            });
          }
        }
      },
      immediate: true
    }
  },

  mounted() {
    this.initializeFromValue();
  },

  methods: {
    log(level, message, ...args) {
      this.logger.log(level, this.$options.name || 'Structure', message, ...args);
    }, // TODO: Remove if not used

    checkConditionalValue() {
      if (!this.conditionalField || !this.input.getParentBuilder) {
        return false;
      }

      const parentBuilder = this.input.getParentBuilder();
      const targetInput = parentBuilder.findInputByKey ? parentBuilder.findInputByKey(this.conditionalField) : null;

      if (!targetInput || !targetInput.getValue) {
        return false;
      }

      return evaluateCondition(targetInput.getValue(), this.conditionalValue, this.conditionalOperator);
    },

    onSwitchChange() {
      const callback = this.input.getOption ? this.input.getOption('callback') : null;

      if (callback && typeof callback === 'function') {
        callback(this.isEnabled, this.currentData);
      }

      if (!this.isEnabled && this.input.getOption && this.input.getOption('clearDataOnDisable')) {
        this.currentData = {};
        this.onNestedUpdate({});
      }

      if (this.input.setValue) {
        this.input.setValue({
          enabled: this.isEnabled,
          data: this.currentData
        });
      }
    },

    onNestedUpdate(data) {
      this.currentData = { ...data };

      if (this.input.setValue) {
        this.input.setValue({
          enabled: this.isEnabled,
          data: this.currentData
        });
      }

      const payload = {
        enabled: this.isEnabled,
        data: this.currentData
      };

      this.emitStructureUpdate({ [this.input.getKey()]: payload });
    },

    initializeFromValue() {
      const value = this.modelValue || this.value;

      if (value && typeof value === 'object') {
        if (value.enabled !== undefined) {
          this.isEnabled = value.enabled;
        } else if (this.defaultEnabled) {
          this.isEnabled = true;
        }

        if (value.data !== undefined) {
          this.currentData = { ...value.data };
        } else {
          this.currentData = {};
        }
      } else if (this.defaultEnabled) {
        this.isEnabled = true;
        this.currentData = {};
      }
    }
  }
};
</script>

<style scoped>
.switch-section-wrapper {
  position: relative;
}

.switch-control {
  position: relative;
}

.efi-check__input:checked {
  background-color: var(--efi-color-primary, var(--efi-host-color-primary, #007bff));
  border-color: var(--efi-color-primary, var(--efi-host-color-primary, #007bff));
}

.efi-check__input:focus {
  border-color: var(--efi-color-focus, var(--efi-host-color-focus, #80bdff));
  box-shadow: 0 0 0 0.2rem var(--efi-color-focus-ring, var(--efi-host-color-focus-ring, rgba(0, 123, 255, 0.25)));
}

.efi-check__label {
  font-weight: 500;
  color: var(--efi-color-text, var(--efi-host-color-text, #495057));
  cursor: pointer;
}

.switch-section-content {
  position: relative;
}

.switch-section-animated {
  animation: slideDown 0.3s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
    max-height: 0;
  }
  to {
    opacity: 1;
    transform: translateY(0);
    max-height: 1000px;
  }
}

.section-header {
  border-bottom: 1px solid var(--efi-color-border, var(--efi-host-color-border, #dee2e6));
  padding-bottom: 0.5rem;
}

.section-title {
  color: var(--efi-color-text, var(--efi-host-color-text, #495057));
  font-weight: 600;
  margin-bottom: 0;
}

.section-content {
  position: relative;
}

.alternative-content {
  margin-top: 1rem;
}

.efi-card {
  border: 1px solid var(--efi-color-border, var(--efi-host-color-border, #dee2e6));
  border-radius: var(--efi-radius, 0.375rem);
  background-color: var(--efi-color-surface, var(--efi-host-color-surface, #fff));
  box-shadow: 0 0.125rem 0.25rem var(--efi-color-shadow, rgba(0, 0, 0, 0.075));
}

.efi-card__header {
  background-color: var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, #f8f9fa));
  border-bottom: 1px solid var(--efi-color-border, var(--efi-host-color-border, #dee2e6));
  padding: 0.75rem 1rem;
  border-radius: 0.375rem 0.375rem 0 0;
}

.efi-card__body {
  padding: 1rem;
}

.efi-alert {
  padding: 0.75rem 1rem;
  margin-bottom: 1rem;
  border: 1px solid transparent;
  border-radius: var(--efi-radius, 0.375rem);
}

.efi-alert--info {
  color: var(--efi-color-info-soft-text, var(--efi-host-color-info-soft-text, #0c5460));
  background-color: var(--efi-color-info-soft, var(--efi-host-color-info-soft, #d1ecf1));
  border-color: var(--efi-color-info-soft-border, var(--efi-host-color-info-soft-border, #bee5eb));
}

/* Responsive adjustments */
@media (max-width: 576px) {
  .efi-check__label {
    font-size: 0.9rem;
  }

  .efi-card__body {
    padding: 0.75rem;
  }

  .section-content {
    padding: 0.5rem 0;
  }
}

/* Focus and hover effects */
.switch-control:hover .efi-check__label {
  color: var(--efi-color-primary, var(--efi-host-color-primary, #007bff));
}

.efi-card:hover {
  box-shadow: 0 0.25rem 0.5rem var(--efi-color-shadow, rgba(0, 0, 0, 0.1));
}

/* Disabled state */
.switch-control input:disabled + label {
  color: var(--efi-color-text-muted, var(--efi-host-color-text-muted, #6c757d));
  cursor: not-allowed;
}

.switch-control input:disabled + label + .efi-muted {
  color: var(--efi-color-text-muted, var(--efi-host-color-text-muted, #adb5bd)) !important;
}
</style>

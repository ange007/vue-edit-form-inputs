<template>
  <div class="switch-section-wrapper">
    <!-- Switch control -->
    <div class="switch-control mb-3">
      <div class="form-check form-switch">
        <input
          :id="switchId"
          v-model="isEnabled"
          class="form-check-input"
          type="checkbox"
          :disabled="isDisabled"
          @change="onSwitchChange"
        />
        <label :for="switchId" class="form-check-label">
          {{ switchLabel }}
        </label>
        <span v-if="showDescription && switchDescription" class="text-muted ms-2">
          {{ switchDescription }}
        </span>
      </div>
    </div>

    <!-- Conditional section content -->
    <div
      v-if="shouldShowSection"
      class="switch-section-content"
      :class="sectionClasses"
    >
      <!-- Section with card styling -->
      <div v-if="useCardStyling" class="card">
        <div v-if="hasContentLabel" class="card-header">
          <h6 class="mb-0">{{ contentLabel }}</h6>
        </div>
        <div class="card-body">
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

      <!-- Section without card styling -->
      <div v-else>
        <div v-if="hasContentLabel" class="section-header mb-3">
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

    <!-- Alternative content when disabled -->
    <div
      v-else-if="hasAlternativeContent"
      class="alternative-content"
    >
      <div class="alert alert-info">
        <div class="d-flex align-items-center">
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="currentColor"
            class="me-2"
          >
            <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2z" />
          </svg>
          <span>{{ alternativeText }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { defineAsyncComponent } from 'vue';
import { createLoggerFromOptions } from '../../utils/Logger';
import { getEFITexts } from '../../utils/localeTexts';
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
    EditFormInputs: defineAsyncComponent(() => import('../EditFormInputs.vue').then(m => m.default))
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
    validationObserver: {
      type: Object,
      default: null
    },
    uiAdapter: {
      type: [String, Object],
      default: null
    }
  },

  emits: ['update:modelValue', 'update:value', 'update:data'],

  data() {
    return {
      logger: createLoggerFromOptions({ logging: this.options.logging }),
      currentData: this.getInitialValue({}),
      isEnabled: false
    };
  },

  computed: {
    resolvedAdapter() {
      if (!this.uiAdapter) {
return 'native';
}

      if (typeof this.uiAdapter === 'string') {
return this.uiAdapter;
}

      if (typeof this.uiAdapter === 'object' && this.uiAdapter.name) {
return this.uiAdapter.name;
}

      return 'native';
    },

    isNativeMode() {
      return this.uiAdapter === 'native' || !this.uiAdapter;
    },

    getInputOption() {
      return (key, defaultValue) => {
        if (this.input && this.input.getOption && typeof this.input.getOption === 'function') {
          return this.input.getOption(key, defaultValue);
        }

        return this.options[key] !== undefined ? this.options[key] : defaultValue;
      };
    },

    inputLabel() {
      if (this.input && this.input.getLabel && typeof this.input.getLabel === 'function') {
        return this.input.getLabel();
      }

      return this.input.label || '';
    },

    hasErrors() {
      if (this.input && this.input.hasErrors && typeof this.input.hasErrors === 'function') {
        return this.input.hasErrors();
      }

      return false;
    },

    switchId() {
      const key = this.input.getKey ? this.input.getKey() : `switch_${this.index}`;

      return `switch_${key}_${this.index}`;
    },

    switchLabel() {
      return this.input.getLabel ? this.input.getLabel() : 'Enable Section';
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

    isDisabled() {
      return this.input.isDisabled ? this.input.isDisabled() : false;
    },

    nestedInputs() {
      // Get the original schema from input.toObject() or directly from input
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
      return this.input.getOption ? this.input.getOption('alternativeText') || 'This section is currently disabled' : 'This section is currently disabled';
    },

    hasAlternativeContent() {
      return this.input.getOption ? this.input.getOption('showAlternativeContent') === true : false;
    },

    shouldShowSection() {
      // If there's a conditional field, check its value
      if (this.conditionalField && this.conditionalValue !== null) {
        return this.checkConditionalValue();
      }

      // Otherwise, use the switch state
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
              // Force reactivity update
              this.isEnabled = this.shouldShowSection;
            });
          }
        }
      },
      immediate: true
    }
  },

  mounted() {
    // Initialize
    this.initializeFromValue();
  },

  methods: {
    emitStructureUpdate(updatedData) {
      this.$emit('update:modelValue', updatedData);
      this.$emit('update:value', updatedData);
      this.$emit('update:data', updatedData);
      this.$emit('input', updatedData);
    },

    getInitialValue(fallback = {}) {
      if (this.modelValue != null) {
return this.modelValue;
}

      if (this.value != null) {
return this.value;
}

      return fallback;
    },

    getInputsFromInput() {
      if (this.input && this.input.getInputs && typeof this.input.getInputs === 'function') {
        return this.input.getInputs();
      }

      return this.input.inputs || [];
    },

    getSchemaFromInput() {
      if (this.input && this.input.toObject && typeof this.input.toObject === 'function') {
        return this.input.toObject();
      }

      return this.input.schema || this.input;
    },

    flattenData(data, prefix, sourceData = null) {
      if (!data || typeof data !== 'object') {
return {};
}

      const checkData = sourceData || this.currentData || this.modelValue;
      const flattenedData = {};
      const useClearKey = this.options.useClearKey === true;

      Object.keys(data).forEach(key => {
        const finalKey = useClearKey ? key : `${prefix}.${key}`;

        if (useClearKey && checkData && Object.prototype.hasOwnProperty.call(checkData, finalKey)) {
          this.logger.warn(`Duplicate key "${finalKey}" — new value will overwrite previous.`);
        }

        flattenedData[finalKey] = data[key];
      });

      return flattenedData;
    },

    unflattenData(prefix, sourceData = null) {
      const data = sourceData || this.currentData || this.modelValue;

      if (!data || typeof data !== 'object') {
return {};
}

      const useClearKey = this.options.useClearKey === true;
      const unflattenedData = {};

      if (useClearKey) {
        Object.keys(data).forEach(key => {
          if (!key.includes('.')) {
unflattenedData[key] = data[key];
}
        });
      } else {
        const prefixDot = `${prefix}.`;

        Object.keys(data).forEach(key => {
          if (key.startsWith(prefixDot)) {
            unflattenedData[key.substring(prefixDot.length)] = data[key];
          }
        });
      }

      return unflattenedData;
    },

    updateRequestParams(newParams) {
      // eslint-disable-next-line vue/no-mutating-props
      this.requestParams = { ...this.requestParams, ...newParams };
      this.$emit('update:requestParams', this.requestParams);
    },

    t(section, key, fallback) {
      const locale = this.options?.locale || 'en';
      const texts = getEFITexts(locale);

      return texts[section]?.[key] ?? fallback ?? key;
    },

    log(level, message, ...args) {
      this.logger.log(level, this.$options.name || 'Structure', message, ...args);
    },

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
      // Handle callback
      const callback = this.input.getOption ? this.input.getOption('callback') : null;

      if (callback && typeof callback === 'function') {
        callback(this.isEnabled, this.currentData);
      }

      // If section is being disabled, optionally clear data
      if (!this.isEnabled && this.input.getOption && this.input.getOption('clearDataOnDisable')) {
        this.currentData = {};
        this.onNestedUpdate({});
      }

      // Update parent about switch state
      if (this.input.setValue) {
        this.input.setValue({
          enabled: this.isEnabled,
          data: this.currentData
        });
      }
    },

    onNestedUpdate(data) {
      this.currentData = { ...data };

      // Update input value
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

      // Use emitStructureUpdate from mixin to preserve all form data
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
          // Initialize empty data structure if not provided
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

.form-check-input:checked {
  background-color: #007bff;
  border-color: #007bff;
}

.form-check-input:focus {
  border-color: #80bdff;
  box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
}

.form-check-label {
  font-weight: 500;
  color: #495057;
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
  border-bottom: 1px solid #dee2e6;
  padding-bottom: 0.5rem;
}

.section-title {
  color: #495057;
  font-weight: 600;
  margin-bottom: 0;
}

.section-content {
  position: relative;
}

.alternative-content {
  margin-top: 1rem;
}

.card {
  border: 1px solid #dee2e6;
  border-radius: 0.375rem;
  background-color: #fff;
  box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
}

.card-header {
  background-color: #f8f9fa;
  border-bottom: 1px solid #dee2e6;
  padding: 0.75rem 1rem;
  border-radius: 0.375rem 0.375rem 0 0;
}

.card-body {
  padding: 1rem;
}

.alert {
  padding: 0.75rem 1rem;
  margin-bottom: 1rem;
  border: 1px solid transparent;
  border-radius: 0.375rem;
}

.alert-info {
  color: #0c5460;
  background-color: #d1ecf1;
  border-color: #bee5eb;
}

/* Responsive adjustments */
@media (max-width: 576px) {
  .form-check-label {
    font-size: 0.9rem;
  }

  .card-body {
    padding: 0.75rem;
  }

  .section-content {
    padding: 0.5rem 0;
  }
}

/* Focus and hover effects */
.switch-control:hover .form-check-label {
  color: #007bff;
}

.card:hover {
  box-shadow: 0 0.25rem 0.5rem rgba(0, 0, 0, 0.1);
}

/* Disabled state */
.switch-control input:disabled + label {
  color: #6c757d;
  cursor: not-allowed;
}

.switch-control input:disabled + label + .text-muted {
  color: #adb5bd !important;
}
</style>

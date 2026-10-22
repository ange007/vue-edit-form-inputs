<template>
  <div class="columns-wrapper">
    <div class="row">
      <div
        v-for="(column, index) in columns"
        :key="`column_${index}`"
        :class="getColumnClasses(column)"
      >
        <edit-form-inputs
          v-if="hasColumnInputs(column)"
          :model-value="currentData"
          :schema="getColumnInputs(column)"
          :options="columnOptions"
          :all-form-data="allFormData"
          :deep-level="deepLevel + 1"
          :request-params="requestParams"
          :validation-observer="validationObserver"
          :ui-adapter="uiAdapter"
          @update:modelValue="onColumnUpdate"
          @update:data="onColumnUpdate"
        />
      </div>
    </div>
  </div>
</template>

<script>
import { defineAsyncComponent } from 'vue';
import { createLoggerFromOptions } from '../../utils/Logger';
import { getEFITexts } from '../../utils/localeTexts';
import _ from 'lodash';

export default {
  name: 'Columns',

  components: {
    // SSR-safety: unwrap `.default` (see SwitchSection.vue for full rationale).
    //
    // `defineAsyncComponent` is not optional here. Vue 2 read a component registered as
    // a bare function as an ASYNC component; Vue 3 does not — a function is a FUNCTIONAL
    // component, and the promise it returns is rendered as the text "[object Promise]".
    // The filter card of every table showed exactly that.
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

  emits: ['update:modelValue', 'update:value', 'update:data', 'input'],

  data() {
    return {
      logger: createLoggerFromOptions({ logging: this.options.logging }),
      currentData: this.getInitialValue({})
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

    isDisabled() {
      if (this.input && this.input.isDisabled && typeof this.input.isDisabled === 'function') {
        return this.input.isDisabled();
      }

      return this.input.disabled || false;
    },

    hasErrors() {
      if (this.input && this.input.hasErrors && typeof this.input.hasErrors === 'function') {
        return this.input.hasErrors();
      }

      return false;
    },

    columns() {
      return this.input.getInputs ? this.input.getInputs() : [];
    },

    columnOptions() {
      return {
        isFlatten: true, // Columns typically use flatten mode
        ...this.options
      };
    }
  },

  watch: {
    modelValue: {
      handler(newValue) {
        if (newValue) {
          this.currentData = { ...newValue };
        }
      },
      immediate: true
    },

    value: {
      handler(newValue) {
        if (newValue) {
          this.currentData = { ...newValue };
        }
      },
      immediate: true
    }
  },

  mounted() {
    if (this.input && this.input.initForView) {
      this.input.initForView({
        currentData: this.currentData,
        onColumnUpdate: this.onColumnUpdate,
        $emit: this.$emit
      });
    }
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

    getColumnClasses(column) {
      const size = column.getOption ? column.getOption('size', 12) : 12;
      const classes = ['col'];

      // Handle different size formats
      if (typeof size === 'number') {
        // Simple number: apply to medium and up
        classes.push(`col-md-${size}`);
      } else if (typeof size === 'object') {
        // Object with breakpoint-specific sizes
        Object.keys(size).forEach(breakpoint => {
          if (breakpoint === 'xs') {
            classes.push(`col-${size[breakpoint]}`);
          } else {
            classes.push(`col-${breakpoint}-${size[breakpoint]}`);
          }
        });
      } else if (typeof size === 'string') {
        // String format like "md-6" or just "6"
        if (size.includes('-')) {
          classes.push(`col-${size}`);
        } else {
          classes.push(`col-md-${size}`);
        }
      }

      // Add auto sizing if no specific size
      if (size === 'auto') {
        classes.push('col-auto');
      }

      return classes.join(' ');
    },

    hasColumnInputs(column) {
      const schema = column.toObject ? column.toObject() : column;
      const inputs = schema.inputs || [];

      return Array.isArray(inputs) && inputs.length > 0;
    },

    getColumnInputs(column) {
      // Prefer getInputs() which returns Input objects — convert each to raw schema
      if (column.getInputs && typeof column.getInputs === 'function') {
        const inputs = column.getInputs();

        if (inputs && Array.isArray(inputs) && inputs.length > 0) {
          return inputs.map(input => {
            if (input && input.toObject) {
return input.toObject();
}

            if (input && input.schema) {
return input.schema;
}

            return input;
          });
        }
      }

      if (column.toObject && typeof column.toObject === 'function') {
        const schema = column.toObject();

        return schema.inputs || schema.items || [];
      }

      return column.inputs || column.items || [];
    },

    onColumnUpdate(data) {
      // Deep merge to preserve data from OTHER columns, but overwrite arrays wholesale
      // (mergeWith array-overwrite) — plain _.merge merges arrays by index and never
      // shrinks them, so removing a tag/list row inside a column would silently reappear.
      this.currentData = _.mergeWith({}, this.currentData, data, (_objValue, srcValue) =>
        Array.isArray(srcValue) ? srcValue : undefined
      );
      this.emitStructureUpdate(this.currentData);
    }
  }
};
</script>

<style scoped>
.columns-wrapper {
  width: 100%;
}

.row {
  display: flex;
  flex-wrap: wrap;
  margin-right: -15px;
  margin-left: -15px;
}

.col {
  position: relative;
  width: 100%;
  padding-right: 15px;
  padding-left: 15px;
}

/* Bootstrap-like column classes */
.col-1 { flex: 0 0 8.333333%; max-width: 8.333333%; }
.col-2 { flex: 0 0 16.666667%; max-width: 16.666667%; }
.col-3 { flex: 0 0 25%; max-width: 25%; }
.col-4 { flex: 0 0 33.333333%; max-width: 33.333333%; }
.col-5 { flex: 0 0 41.666667%; max-width: 41.666667%; }
.col-6 { flex: 0 0 50%; max-width: 50%; }
.col-7 { flex: 0 0 58.333333%; max-width: 58.333333%; }
.col-8 { flex: 0 0 66.666667%; max-width: 66.666667%; }
.col-9 { flex: 0 0 75%; max-width: 75%; }
.col-10 { flex: 0 0 83.333333%; max-width: 83.333333%; }
.col-11 { flex: 0 0 91.666667%; max-width: 91.666667%; }
.col-12 { flex: 0 0 100%; max-width: 100%; }

.col-auto {
  flex: 0 0 auto;
  width: auto;
  max-width: 100%;
}

/* Medium breakpoint and up */
@media (min-width: 768px) {
  .col-md-1 { flex: 0 0 8.333333%; max-width: 8.333333%; }
  .col-md-2 { flex: 0 0 16.666667%; max-width: 16.666667%; }
  .col-md-3 { flex: 0 0 25%; max-width: 25%; }
  .col-md-4 { flex: 0 0 33.333333%; max-width: 33.333333%; }
  .col-md-5 { flex: 0 0 41.666667%; max-width: 41.666667%; }
  .col-md-6 { flex: 0 0 50%; max-width: 50%; }
  .col-md-7 { flex: 0 0 58.333333%; max-width: 58.333333%; }
  .col-md-8 { flex: 0 0 66.666667%; max-width: 66.666667%; }
  .col-md-9 { flex: 0 0 75%; max-width: 75%; }
  .col-md-10 { flex: 0 0 83.333333%; max-width: 83.333333%; }
  .col-md-11 { flex: 0 0 91.666667%; max-width: 91.666667%; }
  .col-md-12 { flex: 0 0 100%; max-width: 100%; }

  .col-md-auto {
    flex: 0 0 auto;
    width: auto;
    max-width: 100%;
  }
}

/* Large breakpoint and up */
@media (min-width: 992px) {
  .col-lg-1 { flex: 0 0 8.333333%; max-width: 8.333333%; }
  .col-lg-2 { flex: 0 0 16.666667%; max-width: 16.666667%; }
  .col-lg-3 { flex: 0 0 25%; max-width: 25%; }
  .col-lg-4 { flex: 0 0 33.333333%; max-width: 33.333333%; }
  .col-lg-5 { flex: 0 0 41.666667%; max-width: 41.666667%; }
  .col-lg-6 { flex: 0 0 50%; max-width: 50%; }
  .col-lg-7 { flex: 0 0 58.333333%; max-width: 58.333333%; }
  .col-lg-8 { flex: 0 0 66.666667%; max-width: 66.666667%; }
  .col-lg-9 { flex: 0 0 75%; max-width: 75%; }
  .col-lg-10 { flex: 0 0 83.333333%; max-width: 83.333333%; }
  .col-lg-11 { flex: 0 0 91.666667%; max-width: 91.666667%; }
  .col-lg-12 { flex: 0 0 100%; max-width: 100%; }

  .col-lg-auto {
    flex: 0 0 auto;
    width: auto;
    max-width: 100%;
  }
}

/* Extra large breakpoint and up */
@media (min-width: 1200px) {
  .col-xl-1 { flex: 0 0 8.333333%; max-width: 8.333333%; }
  .col-xl-2 { flex: 0 0 16.666667%; max-width: 16.666667%; }
  .col-xl-3 { flex: 0 0 25%; max-width: 25%; }
  .col-xl-4 { flex: 0 0 33.333333%; max-width: 33.333333%; }
  .col-xl-5 { flex: 0 0 41.666667%; max-width: 41.666667%; }
  .col-xl-6 { flex: 0 0 50%; max-width: 50%; }
  .col-xl-7 { flex: 0 0 58.333333%; max-width: 58.333333%; }
  .col-xl-8 { flex: 0 0 66.666667%; max-width: 66.666667%; }
  .col-xl-9 { flex: 0 0 75%; max-width: 75%; }
  .col-xl-10 { flex: 0 0 83.333333%; max-width: 83.333333%; }
  .col-xl-11 { flex: 0 0 91.666667%; max-width: 91.666667%; }
  .col-xl-12 { flex: 0 0 100%; max-width: 100%; }

  .col-xl-auto {
    flex: 0 0 auto;
    width: auto;
    max-width: 100%;
  }
}
</style>

<template>
  <component
    :is="sectionAdapter"
    :title="sectionLabel"
    :collapsible="isCollapsible"
    :collapsed="isCollapsed"
    @toggle="toggleCollapse"
  >
    <edit-form-inputs
      v-if="hasNestedInputs"
      :model-value="currentData"
      :schema="nestedInputs"
      :options="nestedOptions"
      :all-form-data="allFormData"
      :deep-level="deepLevel + 1"
      :request-params="requestParams"
      :validation-observer="validationObserver"
      :ui-adapter="uiAdapter"
      @update:modelValue="onNestedUpdate"
      @update:value="onNestedUpdate"
      @update:data="onNestedUpdate"
    />
  </component>
</template>

<script>
import { createLoggerFromOptions } from '../../../utils/Logger';
import { getEFITexts } from '../../../utils/localeTexts';
import _ from 'lodash';

export default {
  name: 'Section',

  components: {
    EditFormInputs: () => import('../../EditFormInputs.vue')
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
    const key = this.input && this.input.getKey ? this.input.getKey() : '';
    const flattenOpt = this.input && this.input.getOption ? this.input.getOption('flatten') : undefined;
    const isFlat = flattenOpt !== undefined ? !!flattenOpt : !!this.options.isFlatten;
    const parentValue = this.getInitialValue({});
    // Keyed + structured → slice (or empty if missing). Keyless OR flatten → root spread.
    let sliced;

    if (key && !isFlat) {
      sliced = (parentValue && typeof parentValue === 'object') ? (parentValue[key] || {}) : {};
    } else {
      sliced = parentValue;
    }

    return {
      logger: createLoggerFromOptions({ logging: this.options.logging }),
      currentData: (sliced && typeof sliced === 'object') ? { ...sliced } : {},
      isCollapsed: false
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

    sectionLabel() {
      return this.input.getLabel ? this.input.getLabel() : '';
    },

    isCollapsible() {
      return this.input.getOption ? this.input.getOption('collapsed', false) : false;
    },

    nestedInputs() {
      const schema = this.input.toObject ? this.input.toObject() : this.input;

      return schema.inputs || [];
    },

    hasNestedInputs() {
      return Array.isArray(this.nestedInputs) && this.nestedInputs.length > 0;
    },

    /** Per-instance flatten resolver: schema `flatten` option > global `options.isFlatten`. */
    isFlattenResolved() {
      const opt = this.input && this.input.getOption ? this.input.getOption('flatten') : undefined;

      if (opt !== undefined) {
return !!opt;
}

      return !!this.options.isFlatten;
    },

    nestedOptions() {
      return {
        ...this.options,
        isFlatten: this.isFlattenResolved
      };
    },

    sectionAdapter() {
      let adapterName = this.resolvedAdapter || 'native';

      const adapterMap = {
        'bootstrap': 'bootstrap-vue-2',
        'bootstrapVue2': 'bootstrap-vue-2',
        'bootstrap-vue': 'bootstrap-vue-2',
        'bootstrapVue3': 'bootstrap-vue-next',
        'bootstrap-vue-3': 'bootstrap-vue-next',
        'vuetify': 'vuetify-2',
        'vuetify2': 'vuetify-2',
        'vuetify3': 'vuetify-3'
      };

      if (adapterMap[adapterName]) {
        adapterName = adapterMap[adapterName];
      }

      if (typeof adapterName !== 'string') {
        adapterName = 'native';
      }

      try {
        return () => import(`./adapters/${adapterName}.vue`);
      } catch (error) {
        return () => import(`./adapters/native.vue`);
      }
    }
  },

  watch: {
    modelValue: {
      handler(newValue) {
        const key = this.input && this.input.getKey ? this.input.getKey() : '';
        // When flatten is forced — keep root data; only nest under key when structured
        const sectionData = (key && !this.isFlattenResolved)
          ? ((newValue || {})[key] || {})
          : { ...(newValue || {}) };

        if (!_.isEqual(sectionData, this.currentData)) {
          this.currentData = sectionData;
        }
      },
      deep: true
    },

    value: {
      handler(newValue) {
        const key = this.input && this.input.getKey ? this.input.getKey() : '';
        const sectionData = (key && !this.isFlattenResolved)
          ? ((newValue || {})[key] || {})
          : { ...(newValue || {}) };

        if (!_.isEqual(sectionData, this.currentData)) {
          this.currentData = sectionData;
        }
      },
      deep: true
    }
  },

  mounted() {
    if (this.isCollapsible) {
      this.isCollapsed = this.input.getOption ? this.input.getOption('defaultCollapsed', false) : false;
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

    toggleCollapse() {
      this.isCollapsed = !this.isCollapsed;
    },

    onNestedUpdate(data) {
      this.currentData = { ...data };
      this.emitUpdate();
    },

    emitUpdate() {
      const key = this.input && this.input.getKey ? this.input.getKey() : '';

      // Wrap under key only when structured. In flatten mode (forced or global) — spread to root.
      if (key && !this.isFlattenResolved) {
        this.emitStructureUpdate({ [key]: { ...this.currentData } });
      } else {
        this.emitStructureUpdate({ ...this.currentData });
      }
    }
  }
};
</script>

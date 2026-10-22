<template>
  <div class="tabs-component">
    <component
      :is="tabsAdapter"
      :tabs="tabs"
      :active-index="activeTabIndex"
      :tab-id="tabId"
      @select-tab="selectTab"
    >
      <!--
        The key belongs on the <template v-for> tag — the Vue 2 compiler
        requires exactly that ("<template v-for> key should be placed on the
        <template> tag"), and Vue 3 accepts it.

        It used to be written AFTER the closing tag, so it was not an
        attribute but TEXT: the form showed ":key=`content_${index}`" next to
        the tab.
      -->
      <template
        v-for="(tab, index) in tabs"
        :key="`content_${index}`"
        #[`tab-${index}`]
      >
        <div class="tab-content-inner">
          <edit-form-inputs
            v-show="hasTabInputs(tab)"
            :model-value="getTabData(index)"
            :schema="getTabInputs(tab)"
            :options="tabOptions"
            :all-form-data="currentData"
            :deep-level="deepLevel + 1"
            :request-params="requestParams"
            :validation-observer="validationObserver"
            :ui-adapter="uiAdapter"
            @update:modelValue="(data) => onTabUpdate(index, data)"
            @update:data="(data) => onTabUpdate(index, data)"
          />
        </div>
      </template>
    </component>
  </div>
</template>

<script>
import { defineAsyncComponent } from 'vue';
import { createLoggerFromOptions } from '../../../utils/Logger';
import { getEFITexts } from '../../../utils/localeTexts';
import { loadStructureAdapter } from '../../../utils/structureAdapterFile';
import _ from 'lodash';

export default {
  name: 'Tabs',

  components: {
    // SSR-safety: unwrap `.default` (see SwitchSection.vue for full rationale).
    // `defineAsyncComponent` is not optional in Vue 3 — a component registered as a
    // bare function is a FUNCTIONAL component there, and the promise it returns is
    // rendered as the text "[object Promise]".
    EditFormInputs: defineAsyncComponent(() => import('../../EditFormInputs.vue').then(m => m.default))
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

  emits: ['update:modelValue', 'update:value', 'update:data', 'input', 'tab-changed'],

  data() {
    const rawValue = this.modelValue || this.value || {};
    const tabsKey = this.input && this.input.getKey ? this.input.getKey() : '';
    const flattenOpt = this.input && this.input.getOption ? this.input.getOption('flatten') : undefined;
    const isFlat = flattenOpt !== undefined ? !!flattenOpt : (this.options.isFlatten !== undefined ? !!this.options.isFlatten : true);
    // Slice from parent data only when Tabs has its own key AND in structured mode
    const initialValue = (tabsKey && !isFlat && rawValue && typeof rawValue === 'object' && !Array.isArray(rawValue) && rawValue[tabsKey] !== undefined)
      ? rawValue[tabsKey]
      : rawValue;

    return {
      logger: createLoggerFromOptions({ logging: this.options.logging }),
      currentData: (initialValue && typeof initialValue === 'object') ? { ...initialValue } : {},
      activeTabIndex: 0,
      tabId: `tabs_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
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

    tabs() {
      const schema = this.input.toObject ? this.input.toObject() : this.input;
      const tabs = schema.tabs || schema.inputs || schema.items || []; // support PHP TabsInput (items) and direct formats

      this.logger.debug('EFI', '[Tabs] tabs:', tabs);

      return Array.isArray(tabs) ? tabs : [];
    },

    /**
     * Per-instance flatten resolution (priority-based):
     *   1. schema option `flatten: true|false` (per-Tabs override)
     *   2. global `options.isFlatten` (passed from EditFormInputs)
     *   3. fallback: true (Tabs default in original lib)
     */
    isFlattenResolved() {
      const opt = this.input && this.input.getOption ? this.input.getOption('flatten') : undefined;

      if (opt !== undefined) {
return !!opt;
}

      if (this.options.isFlatten !== undefined) {
return !!this.options.isFlatten;
}

      return true;
    },

    tabsKey() {
      return this.input && this.input.getKey ? this.input.getKey() : '';
    },

    tabOptions() {
      return {
        ...this.options,
        isFlatten: this.isFlattenResolved
      };
    },

    lazyLoad() {
      return this.input.getOption ? this.input.getOption('lazyLoad', true) : true;
    },

    tabsAdapter() {
      return loadStructureAdapter(
        this.resolvedAdapter,
        fileName => import(`./adapters/${fileName}.vue`),
        (fileName, error) => this.logger.warn(`[Tabs] Failed to load adapter "${fileName}", falling back to native`, error)
      );
    }
  },

  watch: {
    modelValue: {
      handler(newValue) {
        const raw = newValue || {};
        // When Tabs has key, extract our slice from parent data
        const sliced = (this.tabsKey && raw && typeof raw === 'object' && !Array.isArray(raw) && raw[this.tabsKey] !== undefined)
          ? raw[this.tabsKey]
          : raw;
        const newData = (sliced && typeof sliced === 'object') ? sliced : {};

        if (!_.isEqual(newData, this.currentData)) {
          this.currentData = { ...newData };
        }
      },
      deep: true,
      immediate: false
    },

    value: {
      handler(newValue) {
        if (!this.modelValue) {
          const raw = newValue || {};
          const sliced = (this.tabsKey && raw && typeof raw === 'object' && !Array.isArray(raw) && raw[this.tabsKey] !== undefined)
            ? raw[this.tabsKey]
            : raw;
          const newData = (sliced && typeof sliced === 'object') ? sliced : {};

          if (!_.isEqual(newData, this.currentData)) {
            this.currentData = { ...newData };
          }
        }
      },
      deep: true,
      immediate: false
    }
  },

  mounted() {
    const raw = this.modelValue || this.value || {};
    // Apply tabs-level key slice if applicable
    const sliced = (this.tabsKey && !this.isFlattenResolved && raw && typeof raw === 'object' && !Array.isArray(raw) && raw[this.tabsKey] !== undefined)
      ? raw[this.tabsKey]
      : raw;

    this.currentData = (sliced && typeof sliced === 'object') ? { ...sliced } : {};

    if (this.input && this.input.initForView) {
      this.input.initForView({
        currentData: this.currentData,
        activeTabIndex: this.activeTabIndex,
        selectTab: this.selectTab,
        $emit: this.$emit
      });
    }

    // Set default active tab
    const defaultTab = this.input.getOption ? this.input.getOption('defaultActiveTab', 0) : 0;

    if (defaultTab !== this.activeTabIndex) {
      this.activeTabIndex = defaultTab;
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
      // Flatten mode means fields live at the ROOT with their own (unprefixed)
      // keys — that is exactly the "clear key" model. Without this, getTabData's
      // unflattenData filtered currentData by a `tab_x.` prefix that flat backend
      // rows (e.g. work-tasks: {name, date_start, ...}) never have, so every tab
      // received {} and edit forms rendered blank. Non-flatten mode nests under
      // currentData[tabKey] and never reaches this code.
      const useClearKey = this.options.useClearKey === true || this.isFlattenResolved;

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

      // Flatten mode means fields live at the ROOT with their own (unprefixed)
      // keys — that is exactly the "clear key" model. Without this, getTabData's
      // unflattenData filtered currentData by a `tab_x.` prefix that flat backend
      // rows (e.g. work-tasks: {name, date_start, ...}) never have, so every tab
      // received {} and edit forms rendered blank. Non-flatten mode nests under
      // currentData[tabKey] and never reaches this code.
      const useClearKey = this.options.useClearKey === true || this.isFlattenResolved;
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

    hasTabInputs(tab) {
      const inputs = this.getTabInputs(tab);

      return Array.isArray(inputs) && inputs.length > 0;
    },

    getTabInputs(tab) {
      if (!tab) {
return [];
}

      if (tab.inputs) {
        return Array.isArray(tab.inputs) ? tab.inputs : [];
      }

      if (tab.schema) {
        return Array.isArray(tab.schema) ? tab.schema : [];
      }

      return [];
    },

    getTabData(index) {
      const tab = this.tabs[index];

      if (!tab) {
return {};
}

      const tabKey = tab.key || `tab_${index}`;

      if (!this.currentData || typeof this.currentData !== 'object') {
        return {};
      }

      if (this.isFlattenResolved) {
        return this.unflattenData(tabKey, this.currentData);
      }

      return this.currentData[tabKey] || {};
    },

    selectTab(index) {
      if (index >= 0 && index < this.tabs.length) {
        const previousIndex = this.activeTabIndex;

        this.activeTabIndex = index;

        this.$emit('tab-changed', {
          index,
          previousIndex,
          tab: this.tabs[index]
        });
      }
    },

    onTabUpdate(index, data) {
      const tab = this.tabs[index];

      if (!tab) {
return;
}

      const tabKey = tab.key || `tab_${index}`;

      if (this.isFlattenResolved && data && typeof data === 'object') {
        const flattenedData = this.flattenData(data, tabKey, this.currentData);

        this.currentData = { ...this.currentData, ...flattenedData };
      } else {
        this.currentData = { ...this.currentData, [tabKey]: data };
      }

      // Tabs-level key wrap: nest under tabs.key only in structured mode.
      // Flat mode keeps original spread-to-root behavior (default in original lib).
      const payload = (this.tabsKey && !this.isFlattenResolved)
        ? { [this.tabsKey]: { ...this.currentData } }
        : { ...this.currentData };

      this.emitStructureUpdate(payload);
    }
  }
};
</script>

<style scoped>
.tabs-component {
  width: 100%;
}

.tab-content-inner {
  width: 100%;
}
</style>

<template>
  <div class="tabs-component">
    <component :is="tabsAdapter" :tabs="tabs" :active-index="activeTabIndex" :tab-id="tabId" @select-tab="selectTab">
      <!--
        No key on this <template v-for>: it is a dynamic slot list (`#[`tab-${index}`]`); the slot
        name is its identity. (The eslint rule below wants a key; a slot list needs none.)
      -->
      <!-- eslint-disable vue/require-v-for-key -->
      <template v-for="(tab, index) in tabs" #[`tab-${index}`]>
        <div class="tab-content-inner">
          <edit-form-inputs
            v-show="hasTabInputs(tab)"
            :model-value="getTabData(index)"
            :schema="getTabInputs(tab)"
            :options="tabOptions"
            :all-form-data="allFormData"
            :deep-level="deepLevel + 1"
            :request-params="requestParams"
            :ui-adapter="uiAdapter"
            @update:modelValue="data => onTabUpdate(index, data)"
            @update:data="data => onTabUpdate(index, data)"
          />
        </div>
      </template>
      <!-- eslint-enable vue/require-v-for-key -->
    </component>
  </div>
</template>

<script>
import { NestedEditFormInputs } from '../../../utils/nestedForm';
import { createLoggerFromOptions } from '../../../utils/Logger';
import { instanceId } from '../../../utils/uniqueId';
import { resolveAdapterComponent } from '../../../adapters/components';
import NativeAdapter from './adapters/native.vue';
import { useBaseStructure } from '../../../composables/useBaseStructure';
import { isEqual } from '../../../utils/object';

// The duplicate-key warning goes through the option-gated logger (respects options.logging), created lazily:
// `props.options` read in setup() is not tracked.
const structureWarner = props => message => {
  createLoggerFromOptions({ logging: props.options.logging }).warn('structure', message);
};

export default {
  name: 'Tabs',

  components: {
    // SSR-safety: unwrap `.default` (see SwitchSection.vue for full rationale).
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

  emits: ['update:modelValue', 'update:value', 'update:data', 'input', 'tab-changed'],

  setup(props, { emit }) {
    // Tabs keeps its own `isFlattenResolved` (fallback `true`), `currentData` and `getTabData`;
    // `clearKeyWhenFlattened: true` keeps its own clear-key reading.
    return useBaseStructure(props, emit, { clearKeyWhenFlattened: true, warn: structureWarner(props) });
  },

  data() {
    const rawValue = this.modelValue || this.value || {};
    const tabsKey = this.input && this.input.getKey ? this.input.getKey() : '';
    const flattenOpt = this.input && this.input.getOption ? this.input.getOption('flatten') : undefined;
    const isFlat =
      flattenOpt !== undefined ? !!flattenOpt : this.options.isFlatten !== undefined ? !!this.options.isFlatten : true;
    // Slice from parent data only when Tabs has its own key AND in structured mode
    const initialValue =
      tabsKey &&
      !isFlat &&
      rawValue &&
      typeof rawValue === 'object' &&
      !Array.isArray(rawValue) &&
      rawValue[tabsKey] !== undefined
        ? rawValue[tabsKey]
        : rawValue;

    return {
      logger: createLoggerFromOptions({ logging: this.options.logging }),
      currentData: initialValue && typeof initialValue === 'object' ? { ...initialValue } : {},
      activeTabIndex: 0,
      tabId: instanceId('tabs')
    };
  },

  computed: {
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
      return resolveAdapterComponent('structure/Tabs', this.resolvedAdapter, NativeAdapter);
    }
  },

  watch: {
    modelValue: {
      handler(newValue) {
        const raw = newValue || {};
        const sliced =
          this.tabsKey && raw && typeof raw === 'object' && !Array.isArray(raw) && raw[this.tabsKey] !== undefined
            ? raw[this.tabsKey]
            : raw;
        const newData = sliced && typeof sliced === 'object' ? sliced : {};

        if (!isEqual(newData, this.currentData)) {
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
          const sliced =
            this.tabsKey && raw && typeof raw === 'object' && !Array.isArray(raw) && raw[this.tabsKey] !== undefined
              ? raw[this.tabsKey]
              : raw;
          const newData = sliced && typeof sliced === 'object' ? sliced : {};

          if (!isEqual(newData, this.currentData)) {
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
    const sliced =
      this.tabsKey &&
      !this.isFlattenResolved &&
      raw &&
      typeof raw === 'object' &&
      !Array.isArray(raw) &&
      raw[this.tabsKey] !== undefined
        ? raw[this.tabsKey]
        : raw;

    this.currentData = sliced && typeof sliced === 'object' ? { ...sliced } : {};

    if (this.input && this.input.initForView) {
      this.input.initForView({
        currentData: this.currentData,
        activeTabIndex: this.activeTabIndex,
        selectTab: this.selectTab,
        $emit: this.$emit
      });
    }

    const defaultTab = this.input.getOption ? this.input.getOption('defaultActiveTab', 0) : 0;

    if (defaultTab !== this.activeTabIndex) {
      this.activeTabIndex = defaultTab;
    }
  },

  methods: {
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
      // Adapters report a tab NUMBER; ignore anything else (an ID string once slipped through
      // silently) and a re-report of the active tab (bootstrap-vue-next echoes its own state).
      if (!Number.isInteger(index) || index === this.activeTabIndex) {
        return;
      }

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
      const payload =
        this.tabsKey && !this.isFlattenResolved ? { [this.tabsKey]: { ...this.currentData } } : { ...this.currentData };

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

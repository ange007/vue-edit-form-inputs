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
      :ui-adapter="uiAdapter"
      @update:modelValue="onNestedUpdate"
      @update:value="onNestedUpdate"
      @update:data="onNestedUpdate"
    />
  </component>
</template>

<script>
import { resolveAdapterComponent } from '../../../adapters/components';
import NativeAdapter from './adapters/native.vue';
import { useBaseStructure } from '../../../composables/useBaseStructure';
import { isEqual } from '../../../utils/object';
import { NestedEditFormInputs } from '../../../utils/nestedForm';

export default {
  name: 'Section',

  components: {
    // SSR safety: unwrap `.default` (see SwitchSection.vue for the full
    // reasoning).
    // `defineAsyncComponent` in Vue 3 is not an option: a component registered
    // with a bare function is a FUNCTIONAL component, and the promise it
    // returns is rendered as the text "[object Promise]".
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

  emits: ['update:modelValue', 'update:value', 'update:data', 'input'],

  setup(props, { emit }) {
    return useBaseStructure(props, emit);
  },

  data() {
    const key = this.input && this.input.getKey ? this.input.getKey() : '';
    const flattenOpt = this.input && this.input.getOption ? this.input.getOption('flatten') : undefined;
    const isFlat = flattenOpt !== undefined ? !!flattenOpt : !!this.options.isFlatten;
    const parentValue = this.getInitialValue({});
    // Keyed + structured → slice (or empty if missing). Keyless OR flatten → root spread.
    let sliced;

    if (key && !isFlat) {
      sliced = parentValue && typeof parentValue === 'object' ? parentValue[key] || {} : {};
    } else {
      sliced = parentValue;
    }

    return {
      currentData: sliced && typeof sliced === 'object' ? { ...sliced } : {},
      isCollapsed: false
    };
  },

  computed: {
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
      return resolveAdapterComponent('structure/Section', this.resolvedAdapter, NativeAdapter);
    }
  },

  watch: {
    modelValue: {
      handler(newValue) {
        const key = this.input && this.input.getKey ? this.input.getKey() : '';
        // When flatten is forced — keep root data; only nest under key when structured
        const sectionData = key && !this.isFlattenResolved ? (newValue || {})[key] || {} : { ...(newValue || {}) };

        if (!isEqual(sectionData, this.currentData)) {
          this.currentData = sectionData;
        }
      },
      deep: true
    },

    value: {
      handler(newValue) {
        const key = this.input && this.input.getKey ? this.input.getKey() : '';
        const sectionData = key && !this.isFlattenResolved ? (newValue || {})[key] || {} : { ...(newValue || {}) };

        if (!isEqual(sectionData, this.currentData)) {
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

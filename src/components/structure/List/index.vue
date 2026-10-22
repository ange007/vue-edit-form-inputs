<template>
  <div class="list-wrapper" :class="{ 'list-wrapper--compact': isCompact }">
    <!-- List header -->
    <list-header
      v-if="hasLabel || showControls"
      :label="listLabel"
      :count="itemCount"
      :show-count="showItemCount"
      :items-label="t('list', 'items')"
    >
      <template #controls>
        <div v-if="showControls" class="list-controls">
          <component
            :is="buttonComponent"
            v-if="allowAdd && !isAtMaxItems"
            variant="primary"
            :disabled="isDisabled"
            @click="addItem"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="currentColor"
            >
              <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z" />
            </svg>
            {{ addButtonText }}
          </component>

          <component
            :is="buttonComponent"
            v-if="allowClearAll && itemCount > 0"
            variant="outline-danger"
            :disabled="isDisabled"
            @click="clearAll"
          >
            {{ t('list', 'clearAll') }}
          </component>

          <component
            :is="buttonComponent"
            v-if="allowSort && itemCount > 1"
            variant="outline-secondary"
            :disabled="isDisabled"
            @click="toggleSortMode"
          >
            {{ sortMode ? t('list', 'doneSort') : t('list', 'sort') }}
          </component>
        </div>
      </template>
    </list-header>

    <!-- Empty state -->
    <div v-if="itemCount === 0" class="list-body list-body--empty">
      <list-empty-state :text="emptyText">
        <template #action>
          <component
            :is="buttonComponent"
            v-if="allowAdd"
            variant="primary"
            :disabled="isDisabled"
            @click="addItem"
          >
            {{ addButtonText }}
          </component>
        </template>
      </list-empty-state>
    </div>

    <!-- Phase 10G: bulk-actions toolbar -->
    <div v-if="bulkSelectEnabled && selectedCount > 0" class="list-bulk-toolbar list-body">
      <span class="list-bulk-info">{{ selectedCount }} selected</span>
      <button
        v-if="bulkActionsList.includes('duplicate') && allowDuplicate"
        type="button"
        class="btn btn-sm btn-outline-info"
        :disabled="isDisabled"
        @click="bulkDuplicate"
      >
        Duplicate selected
      </button>
      <button
        v-if="bulkActionsList.includes('delete') && allowRemove"
        type="button"
        class="btn btn-sm btn-outline-danger"
        :disabled="isDisabled"
        @click="bulkDelete"
      >
        Delete selected
      </button>
      <button type="button" class="btn btn-sm btn-link" @click="clearSelection">Clear</button>
    </div>

    <!-- List items -->
    <div v-else-if="itemCount > 0" class="list-items list-body" :class="{ 'sort-mode': sortMode, 'list-items--compact': isCompact }">
              <!--
            `v-for` and `:key` sit on the real `<list-item>`, not on a `<template v-for>` wrapper.

            A keyed `<template>` cannot work on both Vue lines: Vue 2's compiler rejects it outright
            (`<template> cannot be keyed. Place the key on real elements instead.`) and Vue 3's
            rejects the key on the child instead (`<template v-for> key should be placed on the
            <template> tag.`). Measured against both compilers, neither placement satisfies both — so
            the wrapper has to go. This package's peer range is `vue ^2.6.0 || ^3.0.0`, and
            vue-block-builder's test suite compiles this component with the Vue 2 compiler, which is
            how the Vue-2-only form surfaced there as a hard failure in six spec files.
        -->

        <list-item
          v-for="(item, index) in listItems"
          v-if="isItemVisible(item)"
          :key="getItemKey(item, index)"


          :index="index"
          :title="getItemTitle(item)"
          :label="getFormattedItemLabel(index)"
          :show-header="showItemHeaders"
          :compact="isCompact"
          :sort-mode="sortMode"
          :allow-sort="allowSort"
          :allow-reorder="allowReorder"
          :allow-duplicate="allowDuplicate"
          :allow-remove="allowRemove"
          :is-first="index === 0"
          :is-last="index === itemCount - 1"
          :is-min-items="isAtMinItems"
          :is-max-items="isAtMaxItems"
          :disabled="isDisabled"
          :dragging="dragIndex === index"
          :bulk-select-enabled="bulkSelectEnabled"
          :bulk-selected="selectedIndices.includes(index)"
          @move-up="moveItem(index, index - 1)"
          @move-down="moveItem(index, index + 1)"
          @duplicate="duplicateItem(index)"
          @remove="removeItem(index)"
          @drag-start="startDrag(index)"
          @bulk-toggle="toggleBulkSelect(index)"
        >
          <edit-form-inputs
            v-if="hasItemInputs"
            :model-value="getItemData(index)"
            :schema="getItemInputs()"
            :options="itemOptions"
            :all-form-data="allFormData"
            :deep-level="deepLevel + 1"
            :request-params="requestParams"
            :validation-observer="validationObserver"
            :ui-adapter="uiAdapter"
            @update:modelValue="(data) => onItemUpdate(index, data)"
            @update:data="(data) => onItemUpdate(index, data)"
          />
        </list-item>

    </div>

    <!-- Add item button (bottom, hidden in compact mode) -->
    <div v-if="!isCompact && allowAdd && itemCount > 0 && !isAtMaxItems" class="add-item-bottom">
      <component
        :is="buttonComponent"
        variant="outline-primary"
        :disabled="isDisabled"
        @click="addItem"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="currentColor"
          class="me-1"
        >
          <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z" />
        </svg>
        {{ addButtonText }}
      </component>
    </div>

    <!-- List info -->
    <div v-if="showListInfo" class="list-info">
      <small class="text-muted">
        {{ itemCount }} / {{ maxItems || '∞' }} {{ t('list', 'items') }}
        <span v-if="minItems > 0"> (min: {{ minItems }})</span>
      </small>
    </div>

    <!-- Validation errors -->
    <div v-if="hasErrors" class="invalid-feedback">
      {{ getErrorMessage() }}
    </div>
  </div>
</template>

<script>
import { createLoggerFromOptions } from '../../../utils/Logger';
import { getEFITexts } from '../../../utils/localeTexts';
import { evaluateExpression, isExpression } from '../../../utils/expressionEval';
import { loadStructureAdapter } from '../../../utils/structureAdapterFile';
import { defineAsyncComponent } from 'vue';
import ListHeader from './ListHeader.vue';
import ListEmptyState from './ListEmptyState.vue';
import ListItem from './ListItem.vue';

export default {
  name: 'List',

  components: {
    ListHeader,
    ListEmptyState,
    ListItem,
    // SSR safety: unwrap `.default` (see SwitchSection.vue for the full
    // reasoning).
    // `defineAsyncComponent` in Vue 3 is not an option: a component registered
    // with a bare function is a FUNCTIONAL component, and the promise it
    // returns is rendered as the text "[object Promise]".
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

  emits: ['update:modelValue', 'update:value', 'update:data', 'input', 'item-added', 'item-removed', 'item-moved'],

  data() {
    const rawValue = this.modelValue || this.value || [];
    const listKey = this.input && this.input.getKey ? this.input.getKey() : null;
    // When structure components receive the full form data object, extract our key slice
    const initialValue = (listKey && !Array.isArray(rawValue) && typeof rawValue === 'object' && rawValue !== null)
      ? (rawValue[listKey] || [])
      : rawValue;
    const arrayValue = Array.isArray(initialValue) ? initialValue : [];

    return {
      logger: createLoggerFromOptions({ logging: this.options.logging }),
      listItems: [...arrayValue],
      sortMode: false,
      dragIndex: null,
      // Phase 10G: bulk-select state
      selectedIndices: []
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

    listLabel() {
      return this.inputLabel;
    },

    hasLabel() {
      return this.listLabel && this.listLabel.trim() !== '';
    },

    allowAdd() {
      return this.input.getOption ? this.input.getOption('allowAdd', true) : true;
    },

    allowRemove() {
      if (!this.input.getOption) {
return true;
}

      // Support both PHP 'can-remove' and direct 'allowRemove' option names
      const canRemove = this.input.getOption('can-remove');

      return canRemove !== undefined ? canRemove : this.input.getOption('allowRemove', true);
    },

    allowReorder() {
      return this.input.getOption ? this.input.getOption('allowReorder', true) : true;
    },

    allowSort() {
      if (!this.input.getOption) {
return true;
}

      // Support both PHP 'can-sort' and direct 'allowSort' option names
      const canSort = this.input.getOption('can-sort');

      return canSort !== undefined ? canSort : this.input.getOption('allowSort', true);
    },

    allowDuplicate() {
      return this.input.getOption ? this.input.getOption('allowDuplicate', true) : true;
    },

    allowClearAll() {
      return this.input.getOption ? this.input.getOption('allowClearAll', true) : true;
    },

    showControls() {
      return this.allowAdd || this.allowClearAll || this.allowSort;
    },

    isCompact() {
      return this.input.getOption ? this.input.getOption('compact', false) : false;
    },

    // Phase 10G: bulk-actions configuration
    bulkActionsList() {
      const v = this.input.getOption ? this.input.getOption('bulkActions', []) : [];

      return Array.isArray(v) ? v : [];
    },
    bulkSelectEnabled() {
      return this.bulkActionsList.length > 0;
    },
    selectedCount() {
      return this.selectedIndices.length;
    },

    // Phase 10G: per-row visibility expression
    itemConditionExpr() {
      return this.input.getOption ? this.input.getOption('itemCondition') : null;
    },

    showItemHeaders() {
      const defaultVal = !this.isCompact;

      return this.input.getOption ? this.input.getOption('showItemHeaders', defaultVal) : defaultVal;
    },

    showItemCount() {
      const defaultVal = !this.isCompact;

      return this.input.getOption ? this.input.getOption('showItemCount', defaultVal) : defaultVal;
    },

    showListInfo() {
      const defaultVal = !this.isCompact;

      return this.input.getOption ? this.input.getOption('showListInfo', defaultVal) : defaultVal;
    },

    minItems() {
      return this.input.getOption ? this.input.getOption('minItems', 0) : 0;
    },

    maxItems() {
      return this.input.getOption ? this.input.getOption('maxItems') : null;
    },

    itemLabelTemplate() {
      const defaultLabel = this.t('list', 'itemLabel', 'Item {index}');
      const template = this.input.getOption ? this.input.getOption('itemLabelTemplate', defaultLabel) : defaultLabel;

      return typeof template === 'string' ? template : defaultLabel;
    },

    addButtonText() {
      const defaultText = this.t('list', 'addItem', 'Add Item');

      return this.input.getOption ? this.input.getOption('addButtonText', defaultText) : defaultText;
    },

    emptyText() {
      const defaultText = this.t('list', 'emptyText', 'No items yet.');

      return this.input.getOption ? this.input.getOption('emptyText', defaultText) : defaultText;
    },

    itemCount() {
      return this.listItems.length;
    },

    isAtMinItems() {
      return this.itemCount <= this.minItems;
    },

    isAtMaxItems() {
      return this.maxItems !== null && this.itemCount >= this.maxItems;
    },

    hasItemInputs() {
      const inputs = this.getItemInputs();

      return Array.isArray(inputs) && inputs.length > 0;
    },

    itemOptions() {
      return {
        isFlatten: this.options.isFlatten,
        ...this.options
      };
    },

    buttonComponent() {
      return loadStructureAdapter(
        this.resolvedAdapter,
        fileName => import(`./adapters/${fileName}.vue`)
      );
    }
  },

  watch: {
    modelValue: {
      handler(newValue) {
        const listKey = this.input && this.input.getKey ? this.input.getKey() : null;
        const rawArray = (listKey && !Array.isArray(newValue) && newValue && typeof newValue === 'object')
          ? (newValue[listKey] || [])
          : newValue;
        const newArray = Array.isArray(rawArray) ? rawArray : [];

        if (JSON.stringify(newArray) !== JSON.stringify(this.listItems)) {
          this.listItems = [...newArray];
        }
      },
      deep: true
    },

    value: {
      handler(newValue) {
        const listKey = this.input && this.input.getKey ? this.input.getKey() : null;
        const rawArray = (listKey && !Array.isArray(newValue) && newValue && typeof newValue === 'object')
          ? (newValue[listKey] || [])
          : newValue;
        const newArray = Array.isArray(rawArray) ? rawArray : [];

        if (JSON.stringify(newArray) !== JSON.stringify(this.listItems)) {
          this.listItems = [...newArray];
        }
      },
      deep: true
    }
  },

  mounted() {
    if (this.input && this.input.initForView) {
      this.input.initForView({
        listItems: this.listItems,
        addItem: this.addItem,
        removeItem: this.removeItem,
        moveItem: this.moveItem,
        clearAll: this.clearAll,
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

    // Phase 10G: per-row visibility evaluation against item data
    isItemVisible(item) {
      const expr = this.itemConditionExpr;

      if (!isExpression(expr)) {
return true;
}

      // Expose item data + 'item' alias + parent form data
      const ctx = { ...(item || {}), item: item || {}, parent: this.allFormData || {} };

      return evaluateExpression(expr, ctx);
    },

    // Phase 10G: bulk-select interactions
    toggleBulkSelect(index) {
      const idx = this.selectedIndices.indexOf(index);

      if (idx >= 0) {
this.selectedIndices.splice(idx, 1);
} else {
this.selectedIndices.push(index);
}
    },
    clearSelection() {
      this.selectedIndices = [];
    },
    bulkDelete() {
      if (this.isDisabled) {
return;
}

      // Sort descending so removing by index doesn't shift later targets
      const sorted = [...this.selectedIndices].sort((a, b) => b - a);

      for (const idx of sorted) {
        if (this.listItems.length <= this.minItems) {
break;
}

        this.listItems.splice(idx, 1);
      }

      this.selectedIndices = [];
      this.emitUpdate();
    },
    bulkDuplicate() {
      if (this.isDisabled) {
return;
}

      // Insert duplicates after each selected (process descending to keep positions stable)
      const sorted = [...this.selectedIndices].sort((a, b) => b - a);

      for (const idx of sorted) {
        if (this.maxItems !== null && this.listItems.length >= this.maxItems) {
break;
}

        const copy = {
          ...JSON.parse(JSON.stringify(this.listItems[idx] || {})),
          _key: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        };

        this.listItems.splice(idx + 1, 0, copy);
      }

      this.selectedIndices = [];
      this.emitUpdate();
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

    getFormattedItemLabel(index) {
      const template = this.itemLabelTemplate;

      if (typeof template === 'string' && template.includes('{index}')) {
        return template.replace('{index}', index + 1);
      }

      return `${this.t('list', 'items', 'Item')} ${index + 1}`;
    },

    getItemKey(item, index) {
      if (typeof item === 'object' && item._key) {
        return item._key;
      }

      return `item_${index}_${Date.now()}`;
    },

    getItemTitle(item) {
      if (typeof item === 'object' && item._title) {
        return item._title;
      }

      return null;
    },

    getItemInputs() {
      const schema = this.input.toObject ? this.input.toObject() : this.input;
      const template = schema.inputs || (schema.options && schema.options.template);

      if (!template) {
return [];
}

      // PHP ColumnsInput::toArray() returns a single object; wrap it in an array
      return Array.isArray(template) ? template : [template];
    },

    getItemData(index) {
      return this.listItems[index] || {};
    },

    createNewItem() {
      const newItem = {
        _key: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      };

      const inputs = this.getItemInputs();

      inputs.forEach(inputSchema => {
        if (inputSchema.key && inputSchema.value !== undefined) {
          newItem[inputSchema.key] = inputSchema.value;
        }
      });

      return newItem;
    },

    addItem() {
      if (this.isAtMaxItems || this.isDisabled) {
return;
}

      const newItem = this.createNewItem();

      this.listItems.push(newItem);

      this.emitUpdate();
      this.$emit('item-added', {
        item: newItem,
        index: this.listItems.length - 1
      });
    },

    removeItem(index) {
      if (this.isAtMinItems || this.isDisabled) {
return;
}

      const removedItem = this.listItems[index];

      this.listItems.splice(index, 1);

      this.emitUpdate();
      this.$emit('item-removed', {
        item: removedItem,
        index
      });
    },

    duplicateItem(index) {
      if (this.isAtMaxItems || this.isDisabled) {
return;
}

      const originalItem = this.listItems[index];
      const duplicatedItem = {
        ...JSON.parse(JSON.stringify(originalItem)),
        _key: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      };

      this.listItems.splice(index + 1, 0, duplicatedItem);

      this.emitUpdate();
      this.$emit('item-added', {
        item: duplicatedItem,
        index: index + 1,
        duplicated: true
      });
    },

    moveItem(fromIndex, toIndex) {
      if (this.isDisabled) {
return;
}

      const item = this.listItems.splice(fromIndex, 1)[0];

      this.listItems.splice(toIndex, 0, item);

      this.emitUpdate();
      this.$emit('item-moved', {
        item,
        fromIndex,
        toIndex
      });
    },

    clearAll() {
      if (this.isDisabled) {
return;
}

      const removedItems = [...this.listItems];

      this.listItems = [];

      this.emitUpdate();
      removedItems.forEach((item, index) => {
        this.$emit('item-removed', { item, index });
      });
    },

    toggleSortMode() {
      this.sortMode = !this.sortMode;
    },

    startDrag(index) {
      this.dragIndex = index;
    },

    onItemUpdate(index, data) {
      if (index >= 0 && index < this.listItems.length) {
        this.listItems[index] = { ...this.listItems[index], ...data };
        this.emitUpdate();
      }
    },

    emitUpdate() {
      const updatedList = [...this.listItems];

      this.emitStructureUpdate({ [this.input.getKey()]: updatedList });
    },

    getErrorMessage() {
      if (this.minItems > 0 && this.itemCount < this.minItems) {
        return `Please add at least ${this.minItems} item${this.minItems > 1 ? 's' : ''}`;
      }

      if (this.maxItems && this.itemCount > this.maxItems) {
        return `Please remove ${this.itemCount - this.maxItems} item${this.itemCount - this.maxItems > 1 ? 's' : ''}`;
      }

      return this.input.getErrorMessage ? this.input.getErrorMessage() : 'Invalid list';
    }
  }
};
</script>

<style scoped>
.list-wrapper {
  width: 100%;
  border: 1px solid var(--list-border-color, #ddd);
  border-radius: var(--list-border-radius, 4px);
  background-color: var(--list-wrapper-bg, #fff);
  /* No overflow:hidden — would clip child popovers/selects/tooltips */
}

.list-bulk-toolbar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--list-bulk-bg, #fff8e1);
  border-bottom: 1px solid var(--list-border-color, #ddd);
}

.list-bulk-info {
  font-size: 0.875rem;
  font-weight: 500;
  margin-right: auto;
}

.list-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.list-body {
  padding: 1rem;
}

.list-body--empty {
  padding: 0;
}

/* When empty state is inside the card, drop its own dashed border/bg */
.list-body--empty :deep(.empty-state) {
  border: 0;
  background: transparent;
}

.list-items {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.list-items--compact {
  gap: 0.25rem;
}

.list-wrapper--compact .list-body {
  padding: 0.5rem;
}

.add-item-bottom {
  text-align: center;
  padding: 0.75rem 1rem;
  border-top: 1px solid var(--list-border-color, #ddd);
  background-color: var(--list-footer-bg, #fafbfc);
}

.list-info {
  text-align: center;
  padding: 0.5rem;
  background-color: var(--list-info-bg, #f8f9fa);
  border-top: 1px solid var(--list-border-color, #ddd);
}

.invalid-feedback {
  display: block;
  color: var(--danger-color, #dc3545);
  font-size: 0.875em;
  margin-top: 0.5rem;
}

.text-muted {
  color: var(--text-muted, #666);
}

.me-1 {
  margin-right: 0.25rem;
}
</style>

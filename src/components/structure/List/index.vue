<template>
  <div class="list-wrapper" :class="{ 'list-wrapper--compact': isCompact }">
    <list-header
      v-if="hasLabel || showControls"
      :label="listLabel"
      :count="itemCount"
      :show-count="showItemCount"
      :items-label="t('list', 'items')"
      :count-text="countText"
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
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path
                d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"
              />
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

    <div v-if="itemCount === 0" class="list-body list-body--empty">
      <list-empty-state :text="emptyText">
        <template #action>
          <component :is="buttonComponent" v-if="allowAdd" variant="primary" :disabled="isDisabled" @click="addItem">
            {{ addButtonText }}
          </component>
        </template>
      </list-empty-state>
    </div>

    <div v-if="bulkSelectEnabled && selectedCount > 0" class="list-bulk-toolbar list-body">
      <bdi class="list-bulk-info">{{ selectedCount }} {{ t('list', 'selected') }}</bdi>
      <button
        v-if="bulkActionsList.includes('duplicate') && allowDuplicate"
        type="button"
        :class="sc('efi-btn efi-btn--sm efi-btn--outline-info')"
        :disabled="isDisabled"
        @click="bulkDuplicate"
      >
        {{ t('list', 'duplicateSelected') }}
      </button>
      <button
        v-if="bulkActionsList.includes('delete') && allowRemove"
        type="button"
        :class="sc('efi-btn efi-btn--sm efi-btn--outline-danger')"
        :disabled="isDisabled"
        @click="bulkDelete"
      >
        {{ t('list', 'deleteSelected') }}
      </button>
      <button type="button" :class="sc('efi-btn efi-btn--sm efi-btn--link')" @click="clearSelection">
        {{ t('list', 'clear') }}
      </button>
    </div>

    <div
      v-if="itemCount > 0"
      class="list-items list-body"
      :class="{ 'sort-mode': sortMode, 'list-items--compact': isCompact }"
    >
      <list-item
        v-for="{ item, index } in visibleRows"
        :key="getItemKey(item, index)"
        :index="index"
        :title="getItemTitle(item)"
        :label="getFormattedItemLabel(index)"
        :numbered="!itemLabelHasIndex"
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
        :bulk-selected="selectedIds.includes(rowIds[index])"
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
          :ui-adapter="uiAdapter"
          @update:modelValue="data => onItemUpdate(index, data)"
          @update:data="data => onItemUpdate(index, data)"
        />
      </list-item>
    </div>

    <div v-if="!isCompact && allowAdd && itemCount > 0 && !isAtMaxItems" class="add-item-bottom">
      <component :is="buttonComponent" variant="outline-primary" :disabled="isDisabled" @click="addItem">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" :class="sc('efi-me-1')">
          <path
            d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"
          />
        </svg>
        {{ addButtonText }}
      </component>
    </div>

    <div v-if="showListInfo" class="list-info">
      <small :class="sc('efi-muted')">
        <!-- one isolated message: in a right-to-left form the numbers and parentheses keep the order the messages give them -->
        <bdi>{{ infoLine }}</bdi>
      </small>
    </div>

    <div v-if="hasErrors" :class="sc('efi-feedback')">
      {{ getErrorMessage() }}
    </div>
  </div>
</template>

<script>
import { useShellClasses } from '../../../composables/useShellClasses';
import { createLoggerFromOptions } from '../../../utils/Logger';
import { useBaseStructure } from '../../../composables/useBaseStructure';
import { evaluateExpression, isExpression } from '../../../utils/expressionEval';
import { resolveAdapterComponent } from '../../../adapters/components';
import NativeAdapter from './adapters/native.vue';
import { NestedEditFormInputs } from '../../../utils/nestedForm';
import ListHeader from './ListHeader.vue';
import ListEmptyState from './ListEmptyState.vue';
import ListItem from './ListItem.vue';
import { createListActions, createRowIds, stripRowKeys, withoutRowKey } from '../../../utils/listActions';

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

  emits: ['update:modelValue', 'update:value', 'update:data', 'input', 'item-added', 'item-removed', 'item-moved'],

  setup(props, { emit }) {
    const { sc } = useShellClasses();

    // No options object: List keeps the strict `options.useClearKey === true`
    // reading, unlike Tabs (`clearKeyWhenFlattened: true`).
    return { ...useBaseStructure(props, emit), sc };
  },

  data() {
    const rawValue = this.modelValue || this.value || [];
    const listKey = this.input && this.input.getKey ? this.input.getKey() : null;
    // When structure components receive the full form data object, extract our key slice
    const initialValue =
      listKey && !Array.isArray(rawValue) && typeof rawValue === 'object' && rawValue !== null
        ? rawValue[listKey] || []
        : rawValue;
    const arrayValue = Array.isArray(initialValue) ? stripRowKeys(initialValue) : [];

    return {
      logger: createLoggerFromOptions({ logging: this.options.logging }),
      listItems: [...arrayValue],
      // Row identities, parallel to listItems: they move with the rows and never enter the data.
      rowIds: createRowIds(arrayValue.length),
      sortMode: false,
      dragIndex: null,
      // Bulk-select state (row ids: indices shift on remove/move)
      selectedIds: []
    };
  },

  computed: {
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

    bulkActionsList() {
      const v = this.input.getOption ? this.input.getOption('bulkActions', []) : [];

      return Array.isArray(v) ? v : [];
    },
    bulkSelectEnabled() {
      return this.bulkActionsList.length > 0;
    },
    // Indices of the selected rows, from the ids (a removed row's id drops out).
    selectedIndices() {
      const ids = this.selectedIds;

      return this.rowIds.map((id, i) => (ids.includes(id) ? i : -1)).filter(i => i >= 0);
    },
    selectedCount() {
      return this.selectedIndices.length;
    },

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

    // the rows that pass `itemCondition`, each with its place in the whole list (the data operations use that place)
    visibleRows() {
      const rows = [];

      this.listItems.forEach((item, index) => {
        if (this.isItemVisible(item)) {
          rows.push({ item, index });
        }
      });

      return rows;
    },

    countText() {
      return this.fmt(
        'list',
        'itemCount',
        [this.itemCount],
        `(${this.itemCount} ${this.t('list', 'items')})`,
        this.itemCount
      );
    },

    infoText() {
      const max = this.maxItems || this.t('list', 'unlimited', '∞');

      return this.fmt(
        'list',
        'info',
        [this.itemCount, max],
        `${this.itemCount} / ${max} ${this.t('list', 'items')}`,
        this.maxItems || 2
      );
    },

    infoLine() {
      return this.minItems > 0 ? `${this.infoText} ${this.minItemsText}` : this.infoText;
    },

    minItemsText() {
      return this.fmt('list', 'minItems', [this.minItems], `(min: ${this.minItems})`);
    },

    itemLabelHasIndex() {
      return this.itemLabelTemplate.includes('{index}');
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
        ...this.options,
        replaceOnSync: true
      };
    },

    buttonComponent() {
      return resolveAdapterComponent('structure/List', this.resolvedAdapter, NativeAdapter);
    }
  },

  watch: {
    modelValue: {
      handler(newValue) {
        const listKey = this.input && this.input.getKey ? this.input.getKey() : null;
        const rawArray =
          listKey && !Array.isArray(newValue) && newValue && typeof newValue === 'object'
            ? newValue[listKey] || []
            : newValue;
        const newArray = Array.isArray(rawArray) ? stripRowKeys(rawArray) : [];

        if (JSON.stringify(newArray) !== JSON.stringify(this.listItems)) {
          this.listItems = [...newArray];
          this.rowIds = createRowIds(newArray.length);
          this.selectedIds = [];
        }
      },
      deep: true
    },

    value: {
      handler(newValue) {
        const listKey = this.input && this.input.getKey ? this.input.getKey() : null;
        const rawArray =
          listKey && !Array.isArray(newValue) && newValue && typeof newValue === 'object'
            ? newValue[listKey] || []
            : newValue;
        const newArray = Array.isArray(rawArray) ? stripRowKeys(rawArray) : [];

        if (JSON.stringify(newArray) !== JSON.stringify(this.listItems)) {
          this.listItems = [...newArray];
          this.rowIds = createRowIds(newArray.length);
          this.selectedIds = [];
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
    isItemVisible(item) {
      const expr = this.itemConditionExpr;

      if (!isExpression(expr)) {
        return true;
      }

      // Expose item data + 'item' alias + parent form data
      const ctx = { ...(item || {}), item: item || {}, parent: this.allFormData || {} };

      return evaluateExpression(expr, ctx);
    },

    toggleBulkSelect(index) {
      const id = this.rowIds[index];
      const at = this.selectedIds.indexOf(id);

      if (at >= 0) {
        this.selectedIds.splice(at, 1);
      } else {
        this.selectedIds.push(id);
      }
    },
    clearSelection() {
      this.selectedIds = [];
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
        this.rowIds.splice(idx, 1);
      }

      this.selectedIds = [];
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

        const copy = withoutRowKey(JSON.parse(JSON.stringify(this.listItems[idx] || {})));

        this.listItems.splice(idx + 1, 0, copy);
        this.rowIds.splice(idx + 1, 0, ...createRowIds(1));
      }

      this.selectedIds = [];
      this.emitUpdate();
    },

    log(level, message, ...args) {
      this.logger.log(level, this.$options.name || 'Structure', message, ...args);
    },

    getFormattedItemLabel(index) {
      const template = this.itemLabelTemplate;

      if (typeof template === 'string' && template.includes('{index}')) {
        return template.replace('{index}', index + 1);
      }

      // a custom template without {index}: the same label on every row, the header adds the number
      return template;
    },

    // One message of the form's i18n with its `{0}`, `{1}` placeholders filled.
    // `count` picks the plural form (`<key>.one|few|many|other`) of the form's language.
    fmt(section, key, params, fallback, count) {
      const text = count === undefined ? this.t(section, key, fallback) : this.tPlural(section, key, count, fallback);

      return text.replace(/\{(\d+)\}/g, (match, n) => params[Number(n)] ?? '');
    },

    // The row's identity: stable across typing, move, add and remove (see rowIds).
    getItemKey(item, index) {
      return this.rowIds[index];
    },

    // The shared item callbacks, built over the live arrays at call time.
    rowActions() {
      return createListActions({
        listItems: this.listItems,
        rowIds: this.rowIds,
        getItemInputs: () => this.getItemInputs(),
        getInputKey: () => (this.input.getKey ? this.input.getKey() : null),
        isAtMinItems: this.isAtMinItems,
        isAtMaxItems: this.isAtMaxItems,
        isDisabled: this.isDisabled,
        emitUpdate: () => this.emitUpdate(),
        emitItemAdded: payload => this.$emit('item-added', payload),
        emitItemRemoved: payload => this.$emit('item-removed', payload)
      });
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
      return this.rowActions().createNewItem();
    },

    addItem() {
      this.rowActions().addItem();
    },

    removeItem(index) {
      this.rowActions().removeItem(index);
    },

    duplicateItem(index) {
      this.rowActions().duplicateItem(index);
    },

    moveItem(fromIndex, toIndex) {
      this.rowActions().moveItem(fromIndex, toIndex, payload => this.$emit('item-moved', payload));
    },

    clearAll() {
      if (this.isDisabled) {
        return;
      }

      const removedItems = [...this.listItems];

      this.listItems = [];
      this.rowIds = [];
      this.selectedIds = [];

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
        return this.t('list', 'minItemsError').replace('{n}', this.minItems);
      }

      if (this.maxItems && this.itemCount > this.maxItems) {
        return `Please remove ${this.itemCount - this.maxItems} item${this.itemCount - this.maxItems > 1 ? 's' : ''}`;
      }

      return this.input.getErrorMessage ? this.input.getErrorMessage() : this.t('list', 'invalid');
    }
  }
};
</script>

<style scoped>
.list-wrapper {
  width: 100%;
  border: 1px solid var(--list-border-color, var(--efi-color-border, var(--efi-host-color-border, #ddd)));
  border-radius: var(--list-border-radius, 4px);
  background-color: var(--list-wrapper-bg, var(--efi-color-surface, var(--efi-host-color-surface, #fff)));
  /* No overflow:hidden — would clip child popovers/selects/tooltips */
}

.list-bulk-toolbar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--list-bulk-bg, var(--efi-color-warning-soft, var(--efi-host-color-warning-soft, #fff8e1)));
  border-bottom: 1px solid var(--list-border-color, var(--efi-color-border, var(--efi-host-color-border, #ddd)));
}

.list-bulk-info {
  font-size: var(--efi-font-size-sm, 0.875rem);
  font-weight: 500;
  margin-inline-end: auto;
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

.list-controls :deep(button),
.add-item-bottom :deep(button) {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  white-space: nowrap;
}

.add-item-bottom {
  text-align: center;
  padding: 0.75rem 1rem;
  border-top: 1px solid var(--list-border-color, var(--efi-color-border, var(--efi-host-color-border, #ddd)));
  background-color: var(--list-footer-bg, var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, #fafbfc)));
}

.list-info {
  text-align: center;
  padding: 0.5rem;
  background-color: var(--list-info-bg, var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, #f8f9fa)));
  border-top: 1px solid var(--list-border-color, var(--efi-color-border, var(--efi-host-color-border, #ddd)));
}

.efi-feedback {
  display: block;
  color: var(--danger-color, var(--efi-color-danger, var(--efi-host-color-danger, #dc3545)));
  font-size: var(--efi-font-size-sm, 0.875em);
  margin-top: 0.5rem;
}

.efi-muted {
  color: var(--text-muted, var(--efi-color-text-muted, var(--efi-host-color-text-muted, #666)));
}

.efi-me-1 {
  margin-inline-end: 0.25rem;
}
</style>

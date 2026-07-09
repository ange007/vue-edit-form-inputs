<template>
  <div class="list-item" :class="itemClasses">
    <list-item-header
      v-if="showHeader"
      :index="index"
      :title="title"
      :label="label"
      :sort-mode="sortMode"
      :allow-sort="allowSort"
      :allow-reorder="allowReorder"
      :allow-duplicate="allowDuplicate"
      :allow-remove="allowRemove"
      :is-first="isFirst"
      :is-last="isLast"
      :is-min-items="isMinItems"
      :is-max-items="isMaxItems"
      :disabled="disabled"
      @move-up="$emit('move-up')"
      @move-down="$emit('move-down')"
      @duplicate="$emit('duplicate')"
      @remove="$emit('remove')"
      @drag-start="$emit('drag-start')"
    />
    <!-- Compact mode: inline row with content + inline remove button -->
    <div v-if="compact && !showHeader" class="item-compact-row">
      <!-- Phase 10G: bulk-select checkbox (when list has bulkActions) -->
      <input
        v-if="bulkSelectEnabled"
        type="checkbox"
        class="item-compact-bulk"
        :checked="bulkSelected"
        :disabled="disabled"
        :aria-label="i18n.t('structure.selectItem', [index + 1])"
        @change="$emit('bulk-toggle')"
      />
      <div class="item-content item-compact-content">
        <slot></slot>
      </div>
      <div class="item-compact-actions">
        <button
          v-if="allowReorder && !isFirst"
          type="button"
          class="control-btn control-btn-secondary"
          :disabled="disabled"
          @click="$emit('move-up')"
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 16 16"
            fill="currentColor"
          >
            <path d="M7.247 4.86l-4.796 5.481c-.566.647-.106 1.659.753 1.659h9.592a1 1 0 0 0 .753-1.659l-4.796-5.48a1 1 0 0 0-1.506 0z" />
          </svg>
        </button>
        <button
          v-if="allowReorder && !isLast"
          type="button"
          class="control-btn control-btn-secondary"
          :disabled="disabled"
          @click="$emit('move-down')"
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 16 16"
            fill="currentColor"
          >
            <path d="M7.247 11.14l-4.796-5.481C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z" />
          </svg>
        </button>
        <!-- Phase 10G: duplicate button (compact mode) -->
        <button
          v-if="allowDuplicate && !isMaxItems"
          type="button"
          class="control-btn control-btn-info"
          :disabled="disabled"
          :title="i18n.t('structure.duplicate')"
          :aria-label="i18n.t('structure.duplicateItem', [index + 1])"
          @click="$emit('duplicate')"
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 16 16"
            fill="currentColor"
          >
            <path d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1v-1z" />
            <path d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5h3zm-3-1A1.5 1.5 0 0 0 5 1.5v1A1.5 1.5 0 0 0 6.5 4h3A1.5 1.5 0 0 0 11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3z" />
          </svg>
        </button>
        <button
          v-if="allowRemove && !isMinItems"
          type="button"
          class="control-btn control-btn-danger"
          :disabled="disabled"
          @click="$emit('remove')"
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 16 16"
            fill="currentColor"
          >
            <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z" />
            <path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z" />
          </svg>
        </button>
      </div>
    </div>
    <div v-else class="item-content" :class="{ 'with-header': showHeader }">
      <slot></slot>
    </div>
  </div>
</template>

<script>
import ListItemHeader from './ListItemHeader.vue';
import { useUiI18n } from '../../../composables/useUiI18n';

export default {
  name: 'ListItem',
  components: { ListItemHeader },
  setup() {
    return { i18n: useUiI18n() };
  },
  props: {
    index: Number,
    title: String,
    label: String,
    showHeader: Boolean,
    compact: Boolean,
    sortMode: Boolean,
    allowSort: Boolean,
    allowReorder: Boolean,
    allowDuplicate: Boolean,
    allowRemove: Boolean,
    isFirst: Boolean,
    isLast: Boolean,
    isMinItems: Boolean,
    isMaxItems: Boolean,
    disabled: Boolean,
    dragging: Boolean,
    // Phase 10G: bulk-select integration
    bulkSelectEnabled: { type: Boolean, default: false },
    bulkSelected: { type: Boolean, default: false }
  },
  emits: ['move-up', 'move-down', 'duplicate', 'remove', 'drag-start', 'bulk-toggle'],
  computed: {
    itemClasses() {
      return {
        sortable: this.sortMode,
        dragging: this.dragging,
        'list-item--compact': this.compact
      };
    }
  }
};
</script>

<style scoped>

.list-item {
  border: 1px solid var(--list-border-color, #ddd);
  border-radius: var(--list-border-radius, 4px);
  background-color: var(--list-item-bg, #fff);
  transition: box-shadow 0.15s ease-in-out;
}

.list-item:hover {
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.list-item.sortable {
  cursor: move;
}

.list-item.dragging {
  opacity: 0.5;
}

.item-content {
  padding: 1rem;
}

/* :deep() pierces scoped boundary — .form-input-wrapper is rendered by child EditFormInputs */
.item-content :deep(.form-input-wrapper) {
  margin-bottom: 0;
}
.item-compact-content :deep(.form-input-wrapper) {
  margin-bottom: 0;
}

.item-content.with-header {
  border-top: none;
}

.list-item--compact .item-content {
  padding: 0.375rem 0.5rem;
}

.item-compact-row {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.item-compact-content {
  flex: 1;
  min-width: 0;
}

.item-compact-actions {
  display: flex;
  flex-shrink: 0;
  gap: 0.125rem;
  align-items: center;
}

.control-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.2rem 0.35rem;
  font-size: 0.75rem;
  font-family: inherit;
  line-height: 1;
  border: 1px solid;
  border-radius: var(--btn-border-radius, 4px);
  cursor: pointer;
  background-color: transparent;
  transition: all 0.15s ease;
}

.control-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.control-btn-secondary {
  color: var(--btn-secondary-color, #666);
  border-color: var(--btn-secondary-border, #999);
}

.control-btn-secondary:hover:not(:disabled) {
  background-color: var(--btn-secondary-hover-bg, #f5f5f5);
}

.control-btn-danger {
  color: var(--btn-danger-color, #dc3545);
  border-color: var(--btn-danger-border, #dc3545);
}

.control-btn-danger:hover:not(:disabled) {
  color: #fff;
  background-color: var(--btn-danger-hover-bg, #dc3545);
}
</style>

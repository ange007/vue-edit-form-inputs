<template>
  <div class="efi-list-item" :class="itemClasses">
    <list-item-header
      v-if="showHeader"
      :index="index"
      :title="title"
      :label="label"
      :numbered="numbered"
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
    <div v-if="compact && !showHeader" class="item-compact-row">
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
      <list-item-controls
        compact
        :index="index"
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
      />
    </div>
    <div v-else class="item-content" :class="{ 'with-header': showHeader }">
      <slot></slot>
    </div>
  </div>
</template>

<script>
import ListItemHeader from './ListItemHeader.vue';
import ListItemControls from './ListItemControls.vue';
import { useUiI18n } from '../../../composables/useUiI18n';

export default {
  name: 'ListItem',
  components: { ListItemHeader, ListItemControls },
  props: {
    index: Number,
    title: String,
    label: String,
    // the label does not hold the row number itself (see ListItemHeader)
    numbered: Boolean,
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
    bulkSelectEnabled: { type: Boolean, default: false },
    bulkSelected: { type: Boolean, default: false }
  },
  emits: ['move-up', 'move-down', 'duplicate', 'remove', 'drag-start', 'bulk-toggle'],
  setup() {
    return { i18n: useUiI18n() };
  },
  computed: {
    itemClasses() {
      return {
        sortable: this.sortMode,
        dragging: this.dragging,
        'efi-list-item--compact': this.compact
      };
    }
  }
};
</script>

<style scoped>
/* `efi-` prefix: a bare `list-item` is a Tailwind utility (`display: list-item`) and drew a marker dot beside the card */
.efi-list-item {
  border: 1px solid var(--list-border-color, var(--efi-color-border, var(--efi-host-color-border, #ddd)));
  border-radius: var(--list-border-radius, 4px);
  background-color: var(--list-item-bg, var(--efi-color-surface, var(--efi-host-color-surface, #fff)));
  color: var(--efi-color-text, var(--efi-host-color-text, inherit));
  transition: box-shadow 0.15s ease-in-out;
}

.efi-list-item:hover {
  box-shadow: 0 2px 4px var(--efi-color-shadow, rgba(0, 0, 0, 0.1));
}

.efi-list-item.sortable {
  cursor: move;
}

.efi-list-item.dragging {
  opacity: 0.5;
}

.item-content {
  padding: 1rem;
}

/* The fields of a row keep the form's own rhythm (EditFormInputs: 1rem between them, none after the last).
   Only the single inline field of a compact row has no margin to give. */
.item-compact-content :deep(.form-input-wrapper) {
  margin-bottom: 0;
}

.item-content.with-header {
  border-top: none;
}

.efi-list-item--compact .item-content {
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
</style>

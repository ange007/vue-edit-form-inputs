<template>
  <div class="item-header">
    <div class="item-title">
      <bdi v-if="showNumber" class="item-number">{{ index + 1 }}.</bdi>
      <span v-if="title" class="item-label" dir="auto">{{ title }}</span>
      <span v-else class="item-label item-label-default" dir="auto">{{ label }}</span>
    </div>
    <list-item-controls
      :index="index"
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
  </div>
</template>

<script>
import ListItemControls from './ListItemControls.vue';

export default {
  name: 'ListItemHeader',
  components: {
    ListItemControls
  },
  props: {
    index: Number,
    title: String,
    label: String,
    // The default label ("Item 3") already holds the row number; a custom title, or a label template without
    // {index}, does not, and gets the number in front of it.
    numbered: Boolean,
    sortMode: Boolean,
    allowSort: Boolean,
    allowReorder: Boolean,
    allowDuplicate: Boolean,
    allowRemove: Boolean,
    isFirst: Boolean,
    isLast: Boolean,
    isMinItems: Boolean,
    isMaxItems: Boolean,
    disabled: Boolean
  },
  emits: ['move-up', 'move-down', 'duplicate', 'remove', 'drag-start'],
  computed: {
    showNumber() {
      return this.numbered || !!this.title;
    }
  }
};
</script>

<style scoped>
.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background-color: var(--item-header-bg, var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, #f8f9fa)));
  border-bottom: 1px solid var(--list-border-color, var(--efi-color-border, var(--efi-host-color-border, #ddd)));
  border-radius: var(--list-border-radius, 4px) var(--list-border-radius, 4px) 0 0;
}

.item-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  flex: 1;
  overflow: hidden;
  margin-inline-end: 0.5rem;
}

.item-number {
  font-weight: 600;
  color: var(--text-primary, var(--efi-color-text, var(--efi-host-color-text, #333)));
  flex-shrink: 0;
}

.item-label {
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-label-default {
  color: var(--text-muted, var(--efi-color-text-muted, var(--efi-host-color-text-muted, #666)));
}
</style>

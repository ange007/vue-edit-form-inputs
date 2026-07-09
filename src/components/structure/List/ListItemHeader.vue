<template>
  <div class="item-header">
    <div class="item-title">
      <span class="item-number">{{ index + 1 }}.</span>
      <span v-if="title" class="item-label">{{ title }}</span>
      <span v-else class="item-label item-label-default">{{ label }}</span>
    </div>
    <list-item-controls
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
  emits: ['move-up', 'move-down', 'duplicate', 'remove', 'drag-start']
};
</script>

<style scoped>
.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background-color: var(--item-header-bg, #f8f9fa);
  border-bottom: 1px solid var(--list-border-color, #ddd);
  border-radius: var(--list-border-radius, 4px) var(--list-border-radius, 4px) 0 0;
}

.item-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  flex: 1;
  overflow: hidden;
  margin-right: 0.5rem;
}

.item-number {
  font-weight: 600;
  color: var(--text-primary, #333);
  flex-shrink: 0;
}

.item-label {
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-label-default {
  color: var(--text-muted, #666);
}
</style>

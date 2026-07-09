<template>
  <div class="item-controls">
    <!-- Sort handle -->
    <button
      v-if="sortMode && allowSort"
      type="button"
      class="control-btn control-btn-secondary sort-handle"
      :disabled="disabled"
      @mousedown="$emit('drag-start')"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="currentColor"
      >
        <path d="M7 2a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM8 4a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM7 6a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
        <path d="M11 2a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM12 4a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM11 6a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
      </svg>
    </button>

    <!-- Move up -->
    <button
      v-if="allowReorder && !sortMode && !isFirst"
      type="button"
      class="control-btn control-btn-secondary"
      :disabled="disabled"
      @click="$emit('move-up')"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="currentColor"
      >
        <path d="M7.247 4.86l-4.796 5.481c-.566.647-.106 1.659.753 1.659h9.592a1 1 0 0 0 .753-1.659l-4.796-5.48a1 1 0 0 0-1.506 0z" />
      </svg>
    </button>

    <!-- Move down -->
    <button
      v-if="allowReorder && !sortMode && !isLast"
      type="button"
      class="control-btn control-btn-secondary"
      :disabled="disabled"
      @click="$emit('move-down')"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="currentColor"
      >
        <path d="M7.247 11.14l-4.796-5.481C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z" />
      </svg>
    </button>

    <!-- Duplicate -->
    <button
      v-if="allowDuplicate && !isMaxItems"
      type="button"
      class="control-btn control-btn-info"
      :disabled="disabled"
      @click="$emit('duplicate')"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="currentColor"
      >
        <path d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1v-1z" />
        <path d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5h3zm-3-1A1.5 1.5 0 0 0 5 1.5v1A1.5 1.5 0 0 0 6.5 4h3A1.5 1.5 0 0 0 11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3z" />
      </svg>
    </button>

    <!-- Remove -->
    <button
      v-if="allowRemove && !isMinItems"
      type="button"
      class="control-btn control-btn-danger"
      :disabled="disabled"
      @click="$emit('remove')"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="currentColor"
      >
        <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z" />
        <path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z" />
      </svg>
    </button>
  </div>
</template>

<script>
export default {
  name: 'ListItemControls',
  props: {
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
.item-controls {
  display: flex;
  gap: 0.25rem;
}

.control-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.25rem 0.5rem;
  font-size: 0.8125rem;
  font-family: inherit;
  line-height: 1.5;
  border: 1px solid;
  border-radius: var(--btn-border-radius, 4px);
  cursor: pointer;
  transition: all 0.15s ease;
  background-color: transparent;
}

.control-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.control-btn-secondary {
  color: var(--btn-secondary-color, #666);
  border-color: var(--btn-secondary-border, #999);
}

.control-btn-secondary:hover:not(:disabled) {
  color: var(--btn-secondary-hover-color, #333);
  background-color: var(--btn-secondary-hover-bg, #f5f5f5);
}

.control-btn-info {
  color: var(--btn-info-color, #0066cc);
  border-color: var(--btn-info-border, #0066cc);
}

.control-btn-info:hover:not(:disabled) {
  color: var(--btn-info-hover-color, #fff);
  background-color: var(--btn-info-hover-bg, #0066cc);
}

.control-btn-danger {
  color: var(--btn-danger-color, #dc3545);
  border-color: var(--btn-danger-border, #dc3545);
}

.control-btn-danger:hover:not(:disabled) {
  color: var(--btn-danger-hover-color, #fff);
  background-color: var(--btn-danger-hover-bg, #dc3545);
}

.sort-handle {
  cursor: grab;
}

.sort-handle:active {
  cursor: grabbing;
}
</style>

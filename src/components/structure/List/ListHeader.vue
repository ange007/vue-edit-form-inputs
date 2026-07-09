<template>
  <div class="list-header">
    <div class="list-title">
      <h6 v-if="label" class="list-label">{{ label }}</h6>
      <span v-if="showCount" class="item-count">({{ count }} {{ itemsLabel }})</span>
    </div>
    <slot name="controls"></slot>
  </div>
</template>

<script>
export default {
  name: 'ListHeader',
  props: {
    label: String,
    count: Number,
    showCount: Boolean,
    itemsLabel: { type: String, default: 'items' }
  }
};
</script>

<style scoped>
.list-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background-color: var(--list-header-bg, #f8f9fa);
  border-bottom: 1px solid var(--list-border-color, #ddd);
}

.list-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
}

.list-label {
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
}

.item-count {
  color: var(--text-muted, #666);
}
</style>

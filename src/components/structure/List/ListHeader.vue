<template>
  <div class="list-header">
    <div class="list-title">
      <h6 v-if="label" class="list-label">{{ label }}</h6>
      <!-- one isolated string: in a right-to-left form the parentheses and the number stay where the message put them -->
      <bdi v-if="showCount" class="item-count">{{ countLabel }}</bdi>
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
    itemsLabel: { type: String, default: 'items' },
    // the whole "(3 items)" message, from the form's i18n; without it the pieces are joined here
    countText: { type: String, default: '' }
  },
  computed: {
    countLabel() {
      return this.countText || `(${this.count} ${this.itemsLabel})`;
    }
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
  background-color: var(--list-header-bg, var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, #f8f9fa)));
  border-bottom: 1px solid var(--list-border-color, var(--efi-color-border, var(--efi-host-color-border, #ddd)));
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
  color: var(--text-muted, var(--efi-color-text-muted, var(--efi-host-color-text-muted, #666)));
}
</style>

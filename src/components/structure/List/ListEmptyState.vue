<template>
  <div class="empty-state">
    <div class="empty-content">
      <svg width="48" height="48" viewBox="0 0 16 16" fill="currentColor" class="empty-icon" aria-hidden="true">
        <path
          d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"
        />
      </svg>
      <p class="empty-text">{{ text }}</p>
      <slot name="action"></slot>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ListEmptyState',
  props: {
    text: {
      type: String,
      required: true
    }
  }
};
</script>

<style scoped>
.empty-state {
  text-align: center;
  padding: 3rem 1rem;
  background-color: var(--empty-state-bg, var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, #f8f9fa)));
  border: 2px dashed var(--empty-state-border, var(--efi-color-border, var(--efi-host-color-border, #ddd)));
  border-radius: var(--list-border-radius, 4px);
}

.empty-content {
  max-width: 300px;
  margin: 0 auto;
}

.empty-icon {
  color: var(--empty-state-icon, var(--efi-color-text-muted, var(--efi-host-color-text-muted, #999)));
  margin-bottom: 1rem;
}

.empty-text {
  color: var(--text-secondary, var(--efi-color-text-muted, var(--efi-host-color-text-muted, #666)));
  margin-bottom: 1.5rem;
}
</style>

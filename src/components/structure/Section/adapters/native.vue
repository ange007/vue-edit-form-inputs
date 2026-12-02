<template>
  <div class="section-wrapper-native">
    <div class="section-card">
      <div
        v-if="hasHeader"
        class="section-header"
        :class="{ 'cursor-pointer': collapsible }"
        @click="collapsible ? $emit('toggle') : null"
      >
        <span class="section-title">{{ title }}</span>
        <span v-if="collapsible" class="collapse-icon">
          <svg :class="{ 'rotate-180': !collapsed }" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path
              d="M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z"
            />
          </svg>
        </span>
      </div>

      <div v-show="!collapsible || !collapsed" class="section-body">
        <slot></slot>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'NativeSectionAdapter',
  props: {
    title: String,
    collapsible: Boolean,
    collapsed: Boolean
  },
  emits: ['toggle'],
  computed: {
    hasHeader() {
      return this.title || this.collapsible;
    }
  }
};
</script>

<style scoped>
.section-wrapper-native {
  margin-bottom: 1rem;
}

.section-card {
  border: 1px solid var(--efi-color-border, var(--efi-host-color-border, #dee2e6));
  border-radius: var(--efi-radius, 0.375rem);
  background-color: var(--efi-color-surface, var(--efi-host-color-surface, #fff));
  /* No overflow:hidden — would clip child popovers/selects/tooltips */
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1.25rem;
  background-color: var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, #f8f9fa));
  border-bottom: 1px solid var(--efi-color-border, var(--efi-host-color-border, #dee2e6));
}

.cursor-pointer {
  cursor: pointer;
}

.section-title {
  font-weight: 600;
  font-size: 1rem;
  color: var(--efi-color-text, var(--efi-host-color-text, #333));
}

.collapse-icon {
  transition: transform 0.2s ease;
}

.rotate-180 {
  transform: rotate(180deg);
}

.section-body {
  padding: 1.25rem;
}
</style>

<template>
  <v-card class="efi-section-vuetify" variant="outlined">
    <v-card-title v-if="hasHeader" class="efi-section-vuetify__title" @click="collapsible ? $emit('toggle') : null">
      <div class="d-flex justify-space-between align-center w-100">
        <span>{{ title }}</span>
        <v-icon v-if="collapsible" aria-hidden="true">
          {{ collapsed ? 'mdi-chevron-down' : 'mdi-chevron-up' }}
        </v-icon>
      </div>
    </v-card-title>
    <v-expand-transition>
      <v-card-text v-show="!collapsible || !collapsed">
        <slot></slot>
      </v-card-text>
    </v-expand-transition>
  </v-card>
</template>

<script>
import { VCard, VCardTitle, VCardText, VIcon, VExpandTransition } from 'vuetify/components';

export default {
  name: 'Vuetify3SectionAdapter',
  components: {
    VCard,
    VCardTitle,
    VCardText,
    VIcon,
    VExpandTransition
  },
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
/* The same card as the other adapters: the form's own surface and border, a muted header at the size of a card header. */
.efi-section-vuetify {
  margin-block-end: 1rem;
  color: var(--efi-color-text, var(--efi-host-color-text, #212529));
  background-color: var(--efi-color-surface, var(--efi-host-color-surface, #fff));
  border-color: var(--efi-color-border, var(--efi-host-color-border, #dee2e6));
}

.efi-section-vuetify__title {
  padding: 0.75rem 1.25rem;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.5;
  background-color: var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, #f8f9fa));
  border-block-end: 1px solid var(--efi-color-border, var(--efi-host-color-border, #dee2e6));
}

.efi-section-vuetify :deep(.v-card-text) {
  padding: 1.25rem;
}
</style>

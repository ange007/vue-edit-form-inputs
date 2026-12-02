<template>
  <b-card>
    <template v-if="hasHeader" #header>
      <div
        class="d-flex justify-content-between align-items-center"
        :class="{ 'cursor-pointer': collapsible }"
        @click="collapsible ? $emit('toggle') : null"
      >
        <span class="efi-section-bs__title">{{ title }}</span>
        <span v-if="collapsible" aria-hidden="true">
          {{ collapsed ? '▼' : '▲' }}
        </span>
      </div>
    </template>
    <b-collapse :model-value="!collapsible || !collapsed">
      <slot></slot>
    </b-collapse>
  </b-card>
</template>

<script>
import { BCard, BCollapse } from 'bootstrap-vue-next';

export default {
  name: 'BootstrapVueNextSectionAdapter',
  components: {
    BCard,
    BCollapse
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
.efi-section-bs__title {
  font-weight: 600;
}
</style>

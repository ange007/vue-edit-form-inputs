<template>
  <b-card>
    <template v-if="hasHeader" #header>
      <div
        class="d-flex justify-content-between align-items-center"
        :class="{ 'cursor-pointer': collapsible }"
        @click="collapsible ? $emit('toggle') : null"
      >
        <span>{{ title }}</span>
        <app-icon
          v-if="collapsible"
          :icon="collapsed ? 'chevron-down' : 'chevron-up'"
        />
      </div>
    </template>
    <b-collapse :visible="!collapsible || !collapsed">
      <slot></slot>
    </b-collapse>
  </b-card>
</template>

<script>
export default {
  name: 'BootstrapVue2SectionAdapter',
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

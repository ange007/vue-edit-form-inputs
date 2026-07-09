<template>
  <v-card>
    <v-card-title v-if="hasHeader" @click="collapsible ? $emit('toggle') : null">
      <div class="d-flex justify-space-between align-center w-100">
        <span>{{ title }}</span>
        <v-icon v-if="collapsible">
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
export default {
  name: 'Vuetify2SectionAdapter',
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

<template>
  <div>
    <v-tabs
      :value="activeIndex"
      @change="$emit('select-tab', $event)"
    >
      <v-tab
        v-for="(tab, index) in tabs"
        :key="`tab_${index}`"
        :disabled="tab.disabled"
      >
        {{ tab.title || tab.label || i18n.t('structure.tab', [index + 1]) }}
      </v-tab>
    </v-tabs>
    <v-tabs-items :value="activeIndex">
      <v-tab-item
        v-for="(tab, index) in tabs"
        :key="`tabpanel_${index}`"
      >
        <slot :name="`tab-${index}`"></slot>
      </v-tab-item>
    </v-tabs-items>
  </div>
</template>

<script>
import { useUiI18n } from '../../../../composables/useUiI18n';

export default {
  name: 'Vuetify2TabsAdapter',
  props: {
    tabs: {
      type: Array,
      required: true
    },
    activeIndex: {
      type: Number,
      default: 0
    }
  },
  emits: ['select-tab'],
  setup() {
    return { i18n: useUiI18n() };
  }
};
</script>

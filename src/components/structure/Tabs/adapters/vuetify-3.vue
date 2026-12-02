<template>
  <div>
    <v-tabs :model-value="activeIndex" @update:model-value="$emit('select-tab', $event)">
      <v-tab v-for="(tab, index) in tabs" :key="`tab_${index}`" :disabled="tab.disabled" :value="index">
        {{ tab.title || tab.label || i18n.t('structure.tab', [index + 1]) }}
      </v-tab>
    </v-tabs>
    <v-window class="efi-tabs-vuetify__window" :model-value="activeIndex">
      <v-window-item v-for="(tab, index) in tabs" :key="`tabpanel_${index}`" :value="index">
        <slot :name="`tab-${index}`"></slot>
      </v-window-item>
    </v-window>
  </div>
</template>

<script>
import { VTabs, VTab, VWindow, VWindowItem } from 'vuetify/components';
import { useUiI18n } from '../../../../composables/useUiI18n';

export default {
  name: 'Vuetify3TabsAdapter',
  components: {
    VTabs,
    VTab,
    VWindow,
    VWindowItem
  },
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

<style scoped>
/* the fields start under the tab strip, not flush against it */
.efi-tabs-vuetify__window {
  padding-block-start: 1rem;
}
</style>

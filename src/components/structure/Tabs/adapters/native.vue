<template>
  <div class="tabs-wrapper-native">
    <!-- Tab navigation -->
    <ul class="tabs-nav" role="tablist">
      <li
        v-for="(tab, index) in tabs"
        :key="`tab_${index}`"
        class="tab-item"
        role="presentation"
      >
        <button
          :id="`tab-${tabId}-${index}`"
          class="tab-button"
          :class="{ active: activeIndex === index }"
          type="button"
          role="tab"
          :aria-selected="activeIndex === index"
          :aria-controls="`tabpanel-${tabId}-${index}`"
          :tabindex="activeIndex === index ? 0 : -1"
          @click="$emit('select-tab', index)"
          @keydown="onTabKeydown($event, index)"
        >
          {{ tab.title || tab.label || i18n.t('structure.tab', [index + 1]) }}
        </button>
      </li>
    </ul>

    <!-- Tab content panels -->
    <div class="tab-content">
      <div
        v-for="(tab, index) in tabs"
        :id="`tabpanel-${tabId}-${index}`"
        :key="`panel_${index}`"
        class="tab-pane"
        :class="{ active: activeIndex === index }"
        role="tabpanel"
        :aria-labelledby="`tab-${tabId}-${index}`"
        :hidden="activeIndex !== index"
        tabindex="0"
      >
        <slot :name="`tab-${index}`">
          <!-- Fallback if slot is empty -->
          <div style="padding: 20px; background: #fff3cd; border: 1px solid #ffc107;">
            <strong>⚠️ No content for tab {{ index }}</strong>
            <br />Slot name: <code>tab-{{ index }}</code>
            <br />Tab label: {{ tab.label || tab.title }}
          </div>
        </slot>
      </div>
    </div>
  </div>
</template>

<script>
import { useUiI18n } from '../../../../composables/useUiI18n';

export default {
  name: 'NativeTabsAdapter',
  props: {
    tabs: {
      type: Array,
      required: true
    },
    activeIndex: {
      type: Number,
      default: 0
    },
    tabId: {
      type: String,
      required: true
    }
  },
  emits: ['select-tab'],
  setup() {
    return { i18n: useUiI18n() };
  },

  mounted() {
    console.log('[NativeTabsAdapter] Mounted');
    console.log('[NativeTabsAdapter] Tabs:', this.tabs);
    console.log('[NativeTabsAdapter] Active index:', this.activeIndex);
    console.log('[NativeTabsAdapter] $slots:', this.$slots);
    console.log('[NativeTabsAdapter] $scopedSlots:', this.$scopedSlots);

    // Check which slots exist
    this.tabs.forEach((tab, index) => {
      const slotName = `tab-${index}`;
      const slots = this.$slots || {};
      const scoped = this.$scopedSlots || {};
      const hasSlot = slots[slotName] || scoped[slotName];

      console.log(`[NativeTabsAdapter] Slot "${slotName}" exists:`, !!hasSlot);
    });
  },

  methods: {
    /**
     * Phase 10E: keyboard navigation per WAI-ARIA tablist pattern.
     * Left/Right cycle, Home/End jump to first/last, Enter/Space activate.
     */
    onTabKeydown(event, index) {
      const total = this.tabs.length;
      let target = -1;

      switch (event.key) {
        case 'ArrowLeft':
          target = (index - 1 + total) % total;
          break;
        case 'ArrowRight':
          target = (index + 1) % total;
          break;
        case 'Home':
          target = 0;
          break;
        case 'End':
          target = total - 1;
          break;
        case 'Enter':
        case ' ':
          this.$emit('select-tab', index);
          event.preventDefault();

          return;
        default:
          return;
      }

      event.preventDefault();
      this.$emit('select-tab', target);
      // Focus the new tab on next tick
      this.$nextTick(() => {
        const el = document.getElementById(`tab-${this.tabId}-${target}`);

        if (el) {
el.focus();
}
      });
    }
  }
};
</script>

<style scoped>
.tabs-wrapper-native {
  width: 100%;
}

.tabs-nav {
  display: flex;
  flex-wrap: wrap;
  list-style: none;
  padding: 0;
  margin: 0;
  border-bottom: 2px solid #dee2e6;
  background-color: #f8f9fa;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.tab-item {
  margin: 0;
}

.tab-button {
  display: block;
  padding: 0.75rem 1.25rem;
  font-family: inherit;
  font-size: 0.9375rem;
  line-height: 1.5;
  color: #495057;
  background-color: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  transition: all 0.15s ease;
  position: relative;
  margin-bottom: -2px;
}

.tab-button:hover {
  color: #0066cc;
  background-color: #e9ecef;
}

.tab-button.active {
  color: #0066cc;
  font-weight: 600;
  border-bottom-color: #0066cc;
  background-color: #fff;
}

.tab-content {
  padding: 1.5rem;
  background-color: #fff;
  border: 1px solid #dee2e6;
  border-top: none;
}

.tab-pane {
  display: none;
}

.tab-pane.active {
  display: block;
}
</style>

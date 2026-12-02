<template>
  <div
    class="rounded-lg shadow-sm border border-[color:var(--efi-color-border,#ddd)] bg-[color:var(--efi-color-surface,#fff)] text-[color:var(--efi-color-text,#333)] mb-4"
  >
    <div
      v-if="hasHeader"
      class="px-5 py-3 bg-[color:var(--efi-color-surface-muted,#f5f5f5)] border-b border-[color:var(--efi-color-border,#ddd)] rounded-t-lg"
      :class="{ 'cursor-pointer': collapsible }"
      @click="collapsible ? $emit('toggle') : null"
    >
      <div class="flex justify-between items-center">
        <h3 class="m-0 text-base font-semibold text-[color:var(--efi-color-text,#333)]">{{ title }}</h3>
        <svg
          v-if="collapsible"
          :class="{ 'rotate-180': !collapsed }"
          class="w-5 h-5 text-[color:var(--efi-color-text-muted,#666)] transition-transform"
          aria-hidden="true"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fill-rule="evenodd"
            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
            clip-rule="evenodd"
          />
        </svg>
      </div>
    </div>

    <div v-show="!collapsible || !collapsed" class="p-5">
      <slot></slot>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TailwindSectionAdapter',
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

<template>
  <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-4">
    <!-- Section header -->
    <div
      v-if="hasHeader"
      class="px-6 py-4 bg-gray-50 border-b border-gray-200"
      :class="{ 'cursor-pointer': collapsible }"
      @click="collapsible ? $emit('toggle') : null"
    >
      <div class="flex justify-between items-center">
        <h3 class="text-lg font-semibold text-gray-800">{{ title }}</h3>
        <svg
          v-if="collapsible"
          :class="{ 'rotate-180': !collapsed }"
          class="w-5 h-5 text-gray-500 transition-transform"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
        </svg>
      </div>
    </div>

    <!-- Section body -->
    <div
      v-show="!collapsible || !collapsed"
      class="px-6 py-4"
    >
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

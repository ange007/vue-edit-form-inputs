<template>
  <div class="columns-grid-native">
    <div
      v-for="(column, index) in columns"
      :key="`column_${index}`"
      :class="getColumnClass(column)"
    >
      <slot :name="`column-${index}`" :column="column" :index="index"></slot>
    </div>
  </div>
</template>

<script>
export default {
  name: 'NativeColumnsAdapter',
  props: {
    columns: {
      type: Array,
      required: true
    }
  },
  methods: {
    getColumnClass(column) {
      const size = column.size || 12;

      return `column column-${size}`;
    }
  }
};
</script>

<style scoped>
.columns-grid-native {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 1rem;
  width: 100%;
}

.column {
  grid-column: span 12;
}

.column-1 { grid-column: span 1; }
.column-2 { grid-column: span 2; }
.column-3 { grid-column: span 3; }
.column-4 { grid-column: span 4; }
.column-5 { grid-column: span 5; }
.column-6 { grid-column: span 6; }
.column-7 { grid-column: span 7; }
.column-8 { grid-column: span 8; }
.column-9 { grid-column: span 9; }
.column-10 { grid-column: span 10; }
.column-11 { grid-column: span 11; }
.column-12 { grid-column: span 12; }

@media (max-width: 768px) {
  .columns-grid-native {
    grid-template-columns: 1fr;
  }

  .column {
    grid-column: span 1 !important;
  }
}
</style>

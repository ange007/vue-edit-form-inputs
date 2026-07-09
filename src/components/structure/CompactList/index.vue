<template>
  <div class="cl-wrapper">
    <label v-if="label" class="cl-label form-label fw-semibold">{{ label }}</label>

    <div
      v-for="(item, i) in items"
      :key="getItemKey(item, i)"
      class="cl-item d-flex align-items-start gap-2 mb-2 p-2 border rounded"
      :class="{
        'cl-item--ghost': dragIndex === i,
        'cl-item--drag-over': dragOverIndex === i && dragIndex !== i
      }"
      :draggable="canSort && !disabled ? true : undefined"
      @dragstart="onDragStart(i, $event)"
      @dragover.prevent="onDragOver(i)"
      @dragleave="onDragLeave"
      @drop.prevent="onDrop(i)"
      @dragend="onDragEnd"
    >
      <span
        v-if="canSort && !disabled"
        class="cl-drag-handle"
        :aria-label="i18n.t('structure.dragReorder')"
        :title="i18n.t('structure.dragReorder')"
      >⠿</span>

      <div class="cl-item-content flex-grow-1">
        <slot
          name="item"
          :item="item"
          :index="i"
          :update="(v) => updateItem(i, v)"
        >
          <edit-form-inputs
            v-if="itemSchema && itemSchema.length"
            :model-value="item"
            :schema="itemSchema"
            :options="itemOptions"
            @update:modelValue="(v) => updateItem(i, v)"
            @update:value="(v) => updateItem(i, v)"
          />
        </slot>
      </div>

      <button
        v-if="allowRemove && !disabled && items.length > minItems"
        type="button"
        class="cl-remove btn btn-outline-danger btn-sm flex-shrink-0"
        :aria-label="i18n.t('structure.removeItem')"
        @click="removeItem(i)"
      >
        ×
      </button>
    </div>

    <div v-if="items.length === 0" class="text-muted small mb-2">No items</div>

    <slot name="add" :add="addItem">
      <button
        v-if="allowAdd && !disabled && items.length < maxItems"
        type="button"
        class="cl-add btn btn-outline-primary btn-sm mt-1"
        @click="addItem"
      >
        + Add
      </button>
    </slot>
  </div>
</template>

<script>
import { defineComponent } from 'vue';
import { useUiI18n } from '../../../composables/useUiI18n';

export default defineComponent({
  name: 'CompactList',

  components: {
    EditFormInputs: () => import('../../EditFormInputs.vue')
  },

  props: {
    modelValue: { type: Array, default: () => [] },
    value: { type: Array, default: null },
    itemSchema: { type: Array, default: () => [] },
    itemOptions: { type: Object, default: () => ({}) },
    label: { type: String, default: '' },
    allowAdd: { type: Boolean, default: true },
    allowRemove: { type: Boolean, default: true },
    canSort: { type: Boolean, default: true },
    minItems: { type: Number, default: 0 },
    maxItems: { type: Number, default: Infinity },
    disabled: { type: Boolean, default: false }
  },

  emits: ['update:modelValue', 'update:data'],

  setup() {
    return { i18n: useUiI18n() };
  },

  data() {
    return {
      dragIndex: null,
      dragOverIndex: null
    };
  },

  computed: {
    items() {
      const val = this.modelValue != null ? this.modelValue : this.value;

      return Array.isArray(val) ? val : [];
    }
  },

  methods: {
    getItemKey(item, i) {
      return (item && (item._key != null ? item._key : item.id != null ? item.id : null)) != null
        ? (item._key || item.id)
        : i;
    },

    emitUpdate(newItems) {
      this.$emit('update:modelValue', newItems);
      this.$emit('update:data', newItems);
    },

    updateItem(index, value) {
      const newItems = [...this.items];

      newItems[index] = value;
      this.emitUpdate(newItems);
    },

    addItem() {
      if (this.items.length >= this.maxItems) {
return;
}

      this.emitUpdate([...this.items, {}]);
    },

    removeItem(index) {
      if (this.items.length <= this.minItems) {
return;
}

      this.emitUpdate(this.items.filter((_, i) => i !== index));
    },

    onDragStart(index, event) {
      this.dragIndex = index;
      event.dataTransfer.effectAllowed = 'move';
    },

    onDragOver(index) {
      this.dragOverIndex = index;
    },

    onDragLeave() {
      this.dragOverIndex = null;
    },

    onDrop(index) {
      if (this.dragIndex === null || this.dragIndex === index) {
        this.dragIndex = null;
        this.dragOverIndex = null;

        return;
      }

      const newItems = [...this.items];
      const [moved] = newItems.splice(this.dragIndex, 1);

      newItems.splice(index, 0, moved);
      this.emitUpdate(newItems);
      this.dragIndex = null;
      this.dragOverIndex = null;
    },

    onDragEnd() {
      this.dragIndex = null;
      this.dragOverIndex = null;
    }
  }
});
</script>

<style scoped>
.cl-drag-handle {
  cursor: grab;
  color: #adb5bd;
  font-size: 1.1em;
  user-select: none;
  padding-top: 2px;
}

.cl-drag-handle:active {
  cursor: grabbing;
}

.cl-item--ghost {
  opacity: 0.4;
}

.cl-item--drag-over {
  border-color: #0d6efd !important;
  background: #f0f5ff;
}
</style>

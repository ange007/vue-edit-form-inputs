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
      :draggable="resolvedCanSort && !disabled ? true : undefined"
      @dragstart="onDragStart(i, $event)"
      @dragover.prevent="onDragOver(i)"
      @dragleave="onDragLeave"
      @drop.prevent="onDrop(i)"
      @dragend="onDragEnd"
    >
      <span
        v-if="resolvedCanSort && !disabled"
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
            v-if="resolvedItemSchema && resolvedItemSchema.length"
            :model-value="item"
            :schema="resolvedItemSchema"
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

    <div v-if="items.length === 0" class="text-muted small mb-2">{{ t('compactList', 'emptyText', 'No items') }}</div>

    <slot name="add" :add="addItem">
      <button
        v-if="allowAdd && !disabled && items.length < maxItems"
        type="button"
        class="cl-add btn btn-outline-primary btn-sm mt-1"
        @click="addItem"
      >
        + {{ resolvedAddButtonText }}
      </button>
    </slot>
  </div>
</template>

<script>
import { defineComponent, defineAsyncComponent } from 'vue';
import { useUiI18n } from '../../../composables/useUiI18n';
import { getEFITexts } from '../../../utils/localeTexts';

export default defineComponent({
  name: 'CompactList',

  components: {
    // SSR-safety: unwrap `.default` (see SwitchSection.vue for full rationale).
    // `defineAsyncComponent` is not optional in Vue 3 — a component registered as a
    // bare function is a FUNCTIONAL component there, and the promise it returns is
    // rendered as the text "[object Promise]".
    EditFormInputs: defineAsyncComponent(() => import('../../EditFormInputs.vue').then(m => m.default))
  },

  props: {
    // Accept Object as well as Array, and default to null (NOT `() => []`).
    // EditFormInputs renders a structure input with `:value="currentData"`
    // (the WHOLE parent data object) + `:input="input"`, and never binds
    // model-value — the component is expected to self-slice its own array
    // out of that object via `input.getKey()`, exactly as List/index.vue
    // does. The previous `modelValue: () => []` default was `!= null`, so
    // `items` always resolved to that empty array and never even looked at
    // `value` — every compact-list in production rendered "No items" and
    // its edits emitted a raw array that the parent then mis-wrote as
    // numeric-index keys. Mirroring List's contract fixes all of that while
    // staying backward-compatible with standalone use (modelValue = a bare
    // array, no `input` → `listKey` null → used directly).
    modelValue: { type: [Array, Object], default: null },
    value: { type: [Array, Object], default: null },
    // The structure-input descriptor EditFormInputs passes down; carries
    // getKey()/getOption() so this component can slice its own key out of
    // the shared parent object and emit keyed patches back.
    input: { type: Object, default: null },
    // `itemSchema` is the intended/documented prop name; `inputs` is what
    // every real caller in this codebase actually uses (vue-block-builder's
    // sections/*.ts all declare the per-item mini-schema as a top-level
    // `inputs: [...]` key, matching the top-level `schema`-prop convention
    // used everywhere else). EditFormInputs' own prop-resolution only
    // forwards `inputs` from a schema root (it's in its universal top-level
    // key whitelist) — `itemSchema` at schema root was silently dropped, so
    // every existing compact-list in production rendered empty item rows.
    // Accept both; `itemSchema` wins if both are somehow given.
    itemSchema: { type: Array, default: () => [] },
    inputs: { type: Array, default: () => [] },
    itemOptions: { type: Object, default: () => ({}) },
    label: { type: String, default: '' },
    allowAdd: { type: Boolean, default: true },
    allowRemove: { type: Boolean, default: true },
    canSort: { type: Boolean, default: true },
    // `allowSort` is the name every real caller uses (under `options`) —
    // `canSort` (the actually-declared prop) was never being set by them.
    allowSort: { type: Boolean, default: true },
    minItems: { type: Number, default: 0 },
    maxItems: { type: Number, default: Infinity },
    // Empty-string sentinel, NOT a literal 'Add' default — a plain string prop
    // default is resolved once and can't react to a locale change, so the
    // actual localized default lives in `resolvedAddButtonText` below instead
    // (falls back to the bundled `list.addItem` text when unset).
    addButtonText: { type: String, default: '' },
    disabled: { type: Boolean, default: false },
    // Forwarded by EditFormInputs as `:options="componentOptions"` (see
    // useResolvedProps.ts) — carries `locale` through to `t()` below, the
    // same contract List/index.vue already relies on.
    options: { type: Object, default: () => ({}) }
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
    // Key this list owns within the parent data object (structure-input
    // mode). Null in standalone mode, where the bound value IS the array.
    listKey() {
      return this.input && typeof this.input.getKey === 'function' ? this.input.getKey() : null;
    },

    items() {
      const raw = this.modelValue != null ? this.modelValue : this.value;

      // Structure-input mode: `raw` is the whole parent object — extract our
      // own slice by key (same self-slicing List/index.vue does).
      if (this.listKey && raw && !Array.isArray(raw) && typeof raw === 'object') {
        return Array.isArray(raw[this.listKey]) ? raw[this.listKey] : [];
      }

      return Array.isArray(raw) ? raw : [];
    },

    resolvedItemSchema() {
      // Standalone usage passes itemSchema/inputs as PROPS. But in
      // structure-input mode EditFormInputs binds structure components with a
      // fixed prop set (value/input/options/…) and never forwards `inputs`
      // — so, exactly like List/index.vue's getItemInputs(), derive the
      // per-item mini-schema from the `input` descriptor
      // (`input.toObject().inputs` or `options.template`). Without this every
      // compact-list rendered rows with EMPTY bodies (drag handle + delete
      // only), since the prop stayed at its `[]` default.
      if (this.itemSchema && this.itemSchema.length) {
        return this.itemSchema;
      }

      if (this.inputs && this.inputs.length) {
        return this.inputs;
      }

      if (this.input) {
        const schema = this.input.toObject ? this.input.toObject() : this.input;
        const tpl = schema.inputs || (schema.options && schema.options.template);

        if (tpl) {
          return Array.isArray(tpl) ? tpl : [tpl];
        }
      }

      return [];
    },

    resolvedCanSort() {
      return this.canSort && this.allowSort;
    },

    resolvedAddButtonText() {
      return this.addButtonText || this.t('compactList', 'addItem', 'Add');
    }
  },

  methods: {
    t(section, key, fallback) {
      const locale = this.options?.locale || 'en';
      const texts = getEFITexts(locale);

      return texts[section]?.[key] ?? fallback ?? key;
    },

    getItemKey(item, i) {
      return (item && (item._key != null ? item._key : item.id != null ? item.id : null)) != null
        ? (item._key || item.id)
        : i;
    },

    emitUpdate(newItems) {
      // Structure-input mode: emit a KEYED patch `{ [key]: items }` — that's
      // what EditFormInputs' onInputBase expects (it spreads the payload's
      // keys back into the parent data). Emitting a raw array there made it
      // write numeric index keys (0,1,2…) into the data root. Standalone
      // mode (no input/key) still emits the bare array as before.
      const payload = this.listKey ? { [this.listKey]: newItems } : newItems;

      this.$emit('update:modelValue', payload);
      this.$emit('update:data', payload);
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
/*
 * `--efi-*` custom properties, each with a LIGHT fallback baked directly into
 * the var() call — zero breaking change for standalone EFI usage with no host
 * theming. A host that also embeds a dark-aware canvas (e.g. vue-block-builder)
 * sets these from its own dark tokens under `[data-pb-appearance='dark']`;
 * everyone else just gets the fallback.
 */
.cl-drag-handle {
  cursor: grab;
  color: var(--efi-muted, #adb5bd);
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
  border-color: var(--efi-accent, #0d6efd) !important;
  background: var(--efi-accent-soft, #f0f5ff);
}
</style>

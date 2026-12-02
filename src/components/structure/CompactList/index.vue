<template>
  <div class="cl-wrapper">
    <label v-if="label" :class="sc('cl-label efi-label efi-semibold')">{{ label }}</label>

    <div
      v-for="(item, i) in items"
      :key="getItemKey(item, i)"
      :class="
        sc('cl-item efi-flex efi-flex--start efi-gap-2 efi-mb-2 efi-p-2 efi-border efi-rounded', {
          'cl-item--ghost': dragIndex === i,
          'cl-item--drag-over': dragOverIndex === i && dragIndex !== i
        })
      "
      :draggable="resolvedCanSort && !isLocked ? true : undefined"
      @dragstart="onDragStart(i, $event)"
      @dragover.prevent="onDragOver(i)"
      @dragleave="onDragLeave"
      @drop.prevent="onDrop(i)"
      @dragend="onDragEnd"
    >
      <span
        v-if="resolvedCanSort && !isLocked"
        class="cl-drag-handle"
        :aria-label="i18n.t('structure.dragReorder')"
        :title="i18n.t('structure.dragReorder')"
        >⠿</span
      >

      <div :class="sc('cl-item-content efi-grow')">
        <slot name="item" :item="item" :index="i" :update="v => updateItem(i, v)">
          <edit-form-inputs
            v-if="resolvedItemSchema && resolvedItemSchema.length"
            :model-value="item"
            :schema="resolvedItemSchema"
            :options="rowFormOptions"
            @update:modelValue="v => updateItem(i, v)"
            @update:value="v => updateItem(i, v)"
          />
        </slot>
      </div>

      <button
        v-if="allowRemove && !isLocked && items.length > minItems"
        type="button"
        :class="sc('cl-remove efi-btn efi-btn--outline-danger efi-btn--sm efi-shrink-0')"
        :aria-label="i18n.t('structure.removeItem')"
        @click="removeItem(i)"
      >
        ×
      </button>
    </div>

    <div v-if="items.length === 0" :class="sc('efi-muted efi-small efi-mb-2')">
      {{ t('compactList', 'emptyText', 'No items') }}
    </div>

    <slot name="add" :add="addItem">
      <button
        v-if="allowAdd && !isLocked && items.length < maxItems"
        type="button"
        :class="sc('cl-add efi-btn efi-btn--outline-primary efi-btn--sm efi-mt-1')"
        @click="addItem"
      >
        + {{ resolvedAddButtonText }}
      </button>
    </slot>
  </div>
</template>

<script>
import { useShellClasses } from '../../../composables/useShellClasses';
import { defineComponent } from 'vue';
import { NestedEditFormInputs } from '../../../utils/nestedForm';
import { useUiI18n } from '../../../composables/useUiI18n';
import { EFI_FORM_LOCK_KEY } from '../../../composables/injectionKeys';
import { nextRowId, createRowIds, stripRowKeys } from '../../../utils/listActions';

export default defineComponent({
  name: 'CompactList',

  components: {
    // SSR-safety: unwrap `.default` (see SwitchSection.vue for full rationale).
    // `defineAsyncComponent` is not optional in Vue 3 — a component registered as a
    // bare function is a FUNCTIONAL component there, and the promise it returns is
    // rendered as the text "[object Promise]".
    EditFormInputs: NestedEditFormInputs
  },

  // The form-level lock EditFormInputs provides (its disabled/readonly/busy props).
  inject: {
    efiFormLock: { from: EFI_FORM_LOCK_KEY, default: null }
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
    // The form's component options; carries `locale` through to `t()` below, as in List
    options: { type: Object, default: () => ({}) }
  },

  emits: ['update:modelValue', 'update:data'],

  setup() {
    const { sc } = useShellClasses();

    return { sc, i18n: useUiI18n() };
  },

  data() {
    return {
      dragIndex: null,
      dragOverIndex: null,
      // Row identities parallel to `items` (kept beside the data, never in it).
      rowIds: [],
      // The ids that go with the list this component last emitted; they replace `rowIds`
      // only when the parent's list changes after it (a rejected update changes nothing).
      pending: null
    };
  },

  computed: {
    // Own `disabled` prop, or the form's lock: no add/remove/reorder while locked.
    isLocked() {
      const lock = this.efiFormLock;

      return this.disabled || !!(lock && (lock.disabled || lock.readonly || lock.busy));
    },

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

    // A row form takes its model whole on an external change (no merge with the row it showed before).
    rowFormOptions() {
      return { ...this.itemOptions, replaceOnSync: true };
    },

    resolvedCanSort() {
      return this.canSort && this.allowSort;
    },

    resolvedAddButtonText() {
      return this.addButtonText || this.t('list', 'addItem', 'Add Item');
    }
  },

  watch: {
    items: {
      deep: true,
      handler(items) {
        const pending = this.pending;

        this.pending = null;

        // Our own emit coming back (possibly normalised by the parent): the rows keep their ids.
        if (pending && pending.ids.length === items.length) {
          this.rowIds = pending.ids;

          return;
        }

        // An external replacement of the list: every row is new.
        this.rowIds = createRowIds(items.length);
      }
    }
  },

  created() {
    this.rowIds = createRowIds(this.items.length);
  },

  methods: {
    t(section, key, fallback) {
      // the form's message system (`<section>.<key>`); `options.locale` wins over the form language when set
      const full = `${section}.${key}`;
      const locale = this.options?.locale ? String(this.options.locale).split('-')[0] : undefined;

      return this.i18n.hasMessage(full, locale) || this.i18n.hasMessage(full, 'en')
        ? this.i18n.t(full, undefined, locale)
        : (fallback ?? key);
    },

    // The row's identity (see rowIds); never read from the data.
    getItemKey(item, i) {
      return this.rowIds[i] !== undefined ? this.rowIds[i] : `row_pending_${i}`;
    },

    emitUpdate(newItems, newIds) {
      newItems = stripRowKeys(newItems);
      this.pending = { ids: newIds || [...this.rowIds] };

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

      this.emitUpdate([...this.items, {}], [...this.rowIds, nextRowId()]);
    },

    removeItem(index) {
      if (this.items.length <= this.minItems) {
        return;
      }

      this.emitUpdate(
        this.items.filter((_, i) => i !== index),
        this.rowIds.filter((_, i) => i !== index)
      );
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

      const newIds = [...this.rowIds];
      const [movedId] = newIds.splice(this.dragIndex, 1);

      newIds.splice(index, 0, movedId);
      this.emitUpdate(newItems, newIds);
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
.cl-add {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  white-space: nowrap;
}

.cl-drag-handle {
  cursor: grab;
  color: var(--efi-color-text-muted, var(--efi-host-color-text-muted, var(--efi-muted, #adb5bd)));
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
  border-color: var(--efi-color-primary, var(--efi-host-color-primary, var(--efi-accent, #0d6efd))) !important;
  background: var(--efi-color-primary-soft, var(--efi-host-color-primary-soft, var(--efi-accent-soft, #f0f5ff)));
}
</style>

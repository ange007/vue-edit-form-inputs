<template>
  <div class="item-controls" :class="{ 'item-controls--compact': compact }">
    <button
      v-if="sortMode && allowSort"
      type="button"
      :class="btn('secondary', 'sort-handle')"
      :disabled="disabled"
      :title="i18n.t('structure.dragReorder')"
      :aria-label="i18n.t('structure.dragReorder')"
      @mousedown="$emit('drag-start')"
    >
      <svg :width="iconSize" :height="iconSize" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M7 2a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM8 4a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM7 6a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
        <path
          d="M11 2a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM12 4a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM11 6a1 1 0 1 1-2 0 1 1 0 0 1 2 0z"
        />
      </svg>
    </button>

    <button
      v-if="allowReorder && !sortMode && !isFirst"
      type="button"
      :class="btn('secondary')"
      :disabled="disabled"
      :title="i18n.t('structure.moveUp')"
      :aria-label="i18n.t('structure.moveUp')"
      @click="$emit('move-up')"
    >
      <svg :width="iconSize" :height="iconSize" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path
          d="M7.247 4.86l-4.796 5.481c-.566.647-.106 1.659.753 1.659h9.592a1 1 0 0 0 .753-1.659l-4.796-5.48a1 1 0 0 0-1.506 0z"
        />
      </svg>
    </button>

    <button
      v-if="allowReorder && !sortMode && !isLast"
      type="button"
      :class="btn('secondary')"
      :disabled="disabled"
      :title="i18n.t('structure.moveDown')"
      :aria-label="i18n.t('structure.moveDown')"
      @click="$emit('move-down')"
    >
      <svg :width="iconSize" :height="iconSize" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path
          d="M7.247 11.14l-4.796-5.481C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z"
        />
      </svg>
    </button>

    <button
      v-if="allowDuplicate && !isMaxItems"
      type="button"
      :class="btn('info')"
      :disabled="disabled"
      :title="i18n.t('structure.duplicate')"
      :aria-label="i18n.t('structure.duplicateItem', [index + 1])"
      @click="$emit('duplicate')"
    >
      <svg :width="iconSize" :height="iconSize" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path
          d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1v-1z"
        />
        <path
          d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5h3zm-3-1A1.5 1.5 0 0 0 5 1.5v1A1.5 1.5 0 0 0 6.5 4h3A1.5 1.5 0 0 0 11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3z"
        />
      </svg>
    </button>

    <button
      v-if="allowRemove && !isMinItems"
      type="button"
      :class="btn('danger')"
      :disabled="disabled"
      :title="i18n.t('structure.removeItem')"
      :aria-label="i18n.t('structure.removeItem')"
      @click="$emit('remove')"
    >
      <svg :width="iconSize" :height="iconSize" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path
          d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"
        />
        <path
          fill-rule="evenodd"
          d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"
        />
      </svg>
    </button>
  </div>
</template>

<script>
import { useShellClasses } from '../../../composables/useShellClasses';
import { useUiI18n } from '../../../composables/useUiI18n';

// Variant -> the shell button class (a real Bootstrap `.btn` on the Bootstrap adapter, the reset-robust efi look elsewhere).
const VARIANT_CLASSES = {
  secondary: 'efi-btn--outline-secondary',
  info: 'efi-btn--outline-info',
  danger: 'efi-btn--outline-danger'
};

export default {
  name: 'ListItemControls',
  props: {
    index: { type: Number, default: 0 },
    // the inline row of a compact list: smaller buttons and icons
    compact: Boolean,
    sortMode: Boolean,
    allowSort: Boolean,
    allowReorder: Boolean,
    allowDuplicate: Boolean,
    allowRemove: Boolean,
    isFirst: Boolean,
    isLast: Boolean,
    isMinItems: Boolean,
    isMaxItems: Boolean,
    disabled: Boolean
  },
  emits: ['move-up', 'move-down', 'duplicate', 'remove', 'drag-start'],
  setup() {
    const { sc } = useShellClasses();

    return { sc, i18n: useUiI18n() };
  },
  computed: {
    iconSize() {
      return this.compact ? 12 : 16;
    }
  },
  methods: {
    // `control-btn-<variant>` stays as the hook of this component's own styles and of the tests.
    btn(variant, extra) {
      return this.sc('control-btn', `control-btn-${variant}`, 'efi-btn efi-btn--sm', VARIANT_CLASSES[variant], extra);
    }
  }
};
</script>

<style scoped>
.item-controls {
  display: flex;
  gap: 0.25rem;
}

.item-controls--compact {
  flex-shrink: 0;
  gap: 0.125rem;
  align-items: center;
}

/* Layout of the icon buttons. The look comes from the shell classes (Bootstrap's `.btn-outline-*`, or `efi-btn--outline-*` on the
   --efi-* tokens); the `:not(.btn)` rules only keep an element reset (Vuetify, Tailwind preflight) from flattening them. */
.control-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.25rem 0.5rem;
  line-height: 1.5;
  cursor: pointer;
}

.item-controls--compact .control-btn {
  padding: 0.2rem 0.35rem;
  line-height: 1;
}

.control-btn:not(.btn) {
  border-width: 1px;
  border-style: solid;
  border-radius: var(--efi-radius, 4px);
  background-color: transparent;
  font-family: inherit;
  transition:
    color 0.15s ease,
    background-color 0.15s ease;
}

.control-btn-secondary:not(.btn) {
  color: var(--efi-color-text-muted, var(--efi-host-color-text-muted, #6c757d));
  border-color: var(--efi-color-border-strong, #adb5bd);
}

.control-btn-secondary:not(.btn):hover:not(:disabled) {
  color: var(--efi-color-text, var(--efi-host-color-text, #212529));
  background-color: var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, #f8f9fa));
}

.control-btn-info:not(.btn) {
  color: var(--efi-color-info, var(--efi-host-color-info, #17a2b8));
  border-color: var(--efi-color-info, var(--efi-host-color-info, #17a2b8));
}

.control-btn-info:not(.btn):hover:not(:disabled) {
  color: var(--efi-color-on-primary, var(--efi-host-color-on-primary, #fff));
  background-color: var(--efi-color-info, var(--efi-host-color-info, #17a2b8));
}

.control-btn-danger:not(.btn) {
  color: var(--efi-color-danger, var(--efi-host-color-danger, #dc3545));
  border-color: var(--efi-color-danger, var(--efi-host-color-danger, #dc3545));
}

.control-btn-danger:not(.btn):hover:not(:disabled) {
  color: var(--efi-color-on-primary, var(--efi-host-color-on-primary, #fff));
  background-color: var(--efi-color-danger, var(--efi-host-color-danger, #dc3545));
}

.control-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.sort-handle {
  cursor: grab;
}

.sort-handle:active {
  cursor: grabbing;
}
</style>

<template>
  <div class="efi-color-palette">
    <div v-if="resolvedThemeSwatches.length" class="efi-color-palette__group">
      <div class="efi-color-palette__group-label">{{ themeLabel || i18n.t('colorPalette.theme') }}</div>
      <div class="efi-color-palette__swatches" role="listbox">
        <button
          v-for="(t, i) in resolvedThemeSwatches"
          :key="`theme-${i}`"
          type="button"
          class="efi-color-palette__swatch"
          :class="{ 'is-active': isActiveValue(t.storeValue) || isActiveColor(t.resolved) }"
          :style="{ background: t.resolved || 'transparent' }"
          :title="t.label || t.name"
          :aria-label="t.label || t.name"
          :disabled="disabled"
          @click="selectSwatch(t.storeValue)"
        ></button>
      </div>
    </div>

    <div v-if="customSwatches.length" class="efi-color-palette__group">
      <div v-if="resolvedThemeSwatches.length" class="efi-color-palette__group-label">
        {{ customLabel || i18n.t('colorPalette.custom') }}
      </div>
      <div class="efi-color-palette__swatches" role="listbox">
        <button
          v-for="(c, i) in customSwatches"
          :key="`custom-${i}`"
          type="button"
          class="efi-color-palette__swatch"
          :class="{ 'is-active': isActiveColor(c) }"
          :style="{ background: c }"
          :title="c"
          :aria-label="c"
          :disabled="disabled"
          @click="selectSwatch(c)"
        ></button>
      </div>
    </div>

    <div v-if="showCustom" class="efi-color-palette__custom">
      <label class="efi-color-palette__custom-label">
        <input
          :id="inputId"
          :aria-describedby="ariaDescribedby"
          type="color"
          class="efi-color-palette__custom-input"
          :value="hexValue"
          :disabled="disabled"
          @input="onCustomInput"
          @change="onCustomChange"
        />
        <span class="efi-color-palette__custom-hint">{{ i18n.t('colorPalette.custom') }}</span>
      </label>
      <input
        type="text"
        class="efi-color-palette__hex"
        :value="modelValue || ''"
        :disabled="disabled"
        :placeholder="placeholder || '#000000'"
        :aria-label="i18n.t('colorPalette.custom')"
        @input="onHexInput"
        @blur="onHexBlur"
      />
      <button
        v-if="modelValue"
        type="button"
        class="efi-color-palette__clear"
        :disabled="disabled"
        :title="i18n.t('colorPalette.clear')"
        @click="clear"
      >
        &times;
      </button>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, inject, type PropType } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { useUiI18n } from '../../../composables/useUiI18n';

export interface ThemeTokenLike {
  name: string;
  cssVar?: string;
  probeClass?: string;
  probeProp?: 'color' | 'background-color';
  label?: string;
}

export interface ResolvedThemeSwatch {
  name: string;
  label?: string;
  /** What gets stored in modelValue when picked: `var(--bs-primary)` or hex */
  storeValue: string;
  /** Resolved CSS color (hex or rgb) used to paint the swatch */
  resolved: string;
}

function readCssVar(name: string): string {
  if (typeof window === 'undefined') {
    return '';
  }

  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function probeClassColor(cls: string, prop: 'color' | 'background-color' = 'color'): string {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return '';
  }

  const probe = document.createElement('span');

  probe.className = cls;
  probe.style.cssText = 'position:absolute;left:-9999px;top:-9999px;visibility:hidden;';
  document.body.appendChild(probe);
  let value = '';

  try {
    value = getComputedStyle(probe).getPropertyValue(prop).trim();
  } finally {
    probe.remove();
  }

  return value;
}

function normHex(value: string): string {
  return (value || '').trim().toLowerCase();
}

export default defineComponent({
  name: 'ColorPaletteInput',

  props: {
    ...baseInputProps,
    palette: {
      type: Array as PropType<string[]>,
      default: () => []
    },
    useThemeColors: {
      type: Boolean,
      default: false
    },
    themeLabel: {
      type: String,
      default: ''
    },
    customLabel: {
      type: String,
      default: ''
    },
    themeTokens: {
      type: Array as PropType<ThemeTokenLike[]>,
      default: () => []
    },
    showCustom: {
      type: Boolean,
      default: true
    }
  },

  emits: ['update:modelValue', 'change', 'input'],

  setup() {
    const injectedPalette = inject<any>('efi-color-palette', null);
    // The host's theme colors: `efiThemeColorTokens`; the older key of vue-block-builder is read when it is absent.
    const injectedThemeTokens = inject<any>('efiThemeColorTokens', null) ?? inject<any>('pb-theme-color-tokens', null);
    const i18n = useUiI18n();

    return { injectedPalette, injectedThemeTokens, i18n };
  },

  data() {
    return {
      inputId: this.id || generateInputId(),
      resolvedThemeSwatches: [] as ResolvedThemeSwatch[],
      themeObserver: null as MutationObserver | null
    };
  },

  computed: {
    customSwatches(): string[] {
      const fromProp = this.palette as string[];
      const list: string[] =
        Array.isArray(fromProp) && fromProp.length
          ? fromProp
          : ((): string[] => {
              const inj = (this as any).injectedPalette;
              const arr = inj && Array.isArray(inj.value || inj) ? inj.value || inj : [];

              return arr;
            })();
      const themeHexSet = new Set(this.resolvedThemeSwatches.map(s => normHex(s.resolved)));

      return list.filter(c => !themeHexSet.has(normHex(c)));
    },
    hexValue(): string {
      const v = (this.modelValue as string) || '';

      if (/^#[0-9a-fA-F]{6}$/.test(v)) {
        return v;
      }

      if (/^#[0-9a-fA-F]{3}$/.test(v)) {
        return (
          '#' +
          v
            .slice(1)
            .split('')
            .map(c => c + c)
            .join('')
        );
      }

      return '#000000';
    }
  },

  mounted() {
    if (this.useThemeColors) {
      this.resolveThemeTokens();
      if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
        this.themeObserver = new MutationObserver(() => this.resolveThemeTokens());
        this.themeObserver.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['class', 'data-bs-theme', 'data-theme']
        });
      }
    }
  },

  beforeUnmount() {
    this.stopWatchingTheme();
  },

  methods: {
    stopWatchingTheme() {
      this.themeObserver?.disconnect();
      this.themeObserver = null;
    },

    resolveThemeTokens() {
      const tokens = this.getTokens();
      const out: ResolvedThemeSwatch[] = [];

      for (const t of tokens) {
        let resolved = '';
        let storeValue = '';

        // Try css var first; if empty (BS4 / customised builds), probe the
        // utility class. Stored value keeps cssVar reference when possible
        // (so theme switching stays live), falls back to resolved hex.
        if (t.cssVar) {
          resolved = readCssVar(t.cssVar);
          if (resolved) {
            storeValue = `var(${t.cssVar})`;
          } else if (t.probeClass) {
            resolved = probeClassColor(t.probeClass, t.probeProp || 'color');
            storeValue = `var(${t.cssVar}, ${resolved})`;
          }
        } else if (t.probeClass) {
          resolved = probeClassColor(t.probeClass, t.probeProp || 'color');
          storeValue = resolved;
        }

        if (!resolved) {
          continue;
        }

        out.push({ name: t.name, label: t.label, storeValue, resolved });
      }

      this.resolvedThemeSwatches = out;
    },
    getTokens(): ThemeTokenLike[] {
      if (Array.isArray(this.themeTokens) && this.themeTokens.length) {
        return this.themeTokens as ThemeTokenLike[];
      }

      const inj = (this as any).injectedThemeTokens;

      if (typeof inj === 'function') {
        return inj() || [];
      }

      if (Array.isArray(inj)) {
        return inj;
      }

      if (inj && Array.isArray(inj.value)) {
        return inj.value;
      }

      return [];
    },
    isActiveValue(v: string): boolean {
      return (this.modelValue || '').trim() === v.trim();
    },
    isActiveColor(c: string): boolean {
      return normHex(this.modelValue as string) === normHex(c);
    },
    isActive(c: string): boolean {
      return this.isActiveColor(c);
    },
    emit(value: string | null) {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
      this.$emit('change', value);
    },
    selectSwatch(c: string) {
      this.emit(c);
    },
    onCustomInput(e: Event) {
      this.emit((e.target as HTMLInputElement).value);
    },
    onCustomChange(e: Event) {
      this.emit((e.target as HTMLInputElement).value);
    },
    onHexInput(e: Event) {
      this.emit((e.target as HTMLInputElement).value);
    },
    onHexBlur(e: Event) {
      const v = (e.target as HTMLInputElement).value.trim();

      if (!v) {
        this.emit(null);

        return;
      }

      if (/^[0-9a-fA-F]{6}$/.test(v)) {
        this.emit('#' + v);
      } else if (/^[0-9a-fA-F]{3}$/.test(v)) {
        this.emit('#' + v);
      }
    },
    clear() {
      this.emit(null);
    }
  }
});
</script>

<style lang="scss">
.efi-color-palette {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  &__group {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }
  &__group-label {
    font-size: 0.75rem;
    color: var(--efi-color-text-muted, var(--efi-host-color-text-muted, var(--efi-muted, rgba(0, 0, 0, 0.5))));
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  &__swatches {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }
  &__swatch {
    width: 24px;
    height: 24px;
    border-radius: var(--efi-radius, 6px);
    border: 1px solid var(--efi-color-border, var(--efi-host-color-border, var(--efi-border, rgba(0, 0, 0, 0.18))));
    padding: 0;
    cursor: pointer;
    transition:
      transform 0.12s ease,
      box-shadow 0.12s ease;

    &:hover {
      transform: translateY(-1px);
    }
    &.is-active {
      box-shadow:
        0 0 0 2px var(--efi-color-surface, var(--efi-host-color-surface, var(--efi-bg, #fff))),
        0 0 0 4px var(--efi-color-primary, var(--efi-host-color-primary, var(--efi-accent, var(--bs-primary, #0d6efd))));
    }
    &:disabled {
      cursor: not-allowed;
      opacity: 0.5;
    }
  }
  &__custom {
    display: flex;
    gap: 0.5rem;
    align-items: center;
  }
  &__custom-label {
    position: relative;
    display: inline-flex;
    align-items: center;
    cursor: pointer;
  }
  &__custom-input {
    width: 32px;
    height: 32px;
    border: 1px solid var(--efi-color-border, var(--efi-host-color-border, var(--efi-border, rgba(0, 0, 0, 0.18))));
    border-radius: var(--efi-radius, 6px);
    padding: 0;
    background: transparent;
    cursor: pointer;
    &:disabled {
      cursor: not-allowed;
      opacity: 0.5;
    }
  }
  &__custom-hint {
    margin-inline-start: 0.4rem;
    font-size: 0.85rem;
    color: var(--efi-color-text-muted, var(--efi-host-color-text-muted, var(--efi-muted, rgba(0, 0, 0, 0.55))));
  }
  &__hex {
    flex: 1;
    min-width: 80px;
    padding: 0.3rem 0.5rem;
    border: 1px solid var(--efi-color-border, var(--efi-host-color-border, var(--efi-border, rgba(0, 0, 0, 0.2))));
    border-radius: var(--efi-radius, 4px);
    background: var(--efi-color-surface, var(--efi-host-color-surface, var(--efi-bg, #fff)));
    color: var(--efi-color-text, var(--efi-host-color-text, var(--efi-fg, #212529)));
    font-family: var(--efi-font-family-mono, ui-monospace, monospace);
    font-size: 0.85rem;
  }
  &__clear {
    background: transparent;
    border: 1px solid var(--efi-color-border, var(--efi-host-color-border, var(--efi-border, rgba(0, 0, 0, 0.15))));
    border-radius: var(--efi-radius, 4px);
    width: 28px;
    height: 28px;
    line-height: 1;
    color: var(--efi-color-text, var(--efi-host-color-text, var(--efi-fg, inherit)));
    cursor: pointer;
    &:hover {
      background: var(
        --efi-color-surface-muted,
        var(--efi-host-color-surface-muted, var(--efi-surface, rgba(0, 0, 0, 0.05)))
      );
    }
  }
}
</style>

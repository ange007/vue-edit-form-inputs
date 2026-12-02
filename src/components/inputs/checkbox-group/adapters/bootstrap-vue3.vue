<template>
  <b-form-checkbox-group
    :id="id"
    ref="groupRef"
    :model-value="modelValue"
    :options="normalizedOptions"
    :disabled="disabled"
    :required="required"
    :name="name"
    :stacked="stacked"
    :state="errorMessage ? false : null"
    @update:model-value="handleInput"
  >
    <!-- bootstrap-vue-next options carry only `text`: the HTML some options send (a colored badge) is looked up here by value for the option slot. -->
    <template #option="{ value, text }">
      <span v-if="htmlByValue[normalizeValue(value)]" v-html="htmlByValue[normalizeValue(value)]"></span>
      <span v-else>{{ text }}</span>
    </template>
  </b-form-checkbox-group>
</template>

<script lang="ts">
import { defineComponent, nextTick, type PropType } from 'vue';
import { normalizeOptions } from '../../../../utils/options';
// @ts-expect-error — TS resolution gap only; BFormCheckboxGroup exists at runtime.
import { BFormCheckboxGroup } from 'bootstrap-vue-next';

const setAttr = (input: HTMLInputElement, name: string, value: string | undefined): void => {
  if (value === undefined) {
    input.removeAttribute(name);
  } else {
    input.setAttribute(name, value);
  }
};

export default defineComponent({
  name: 'BootstrapVue3CheckboxGroupInput',

  components: { BFormCheckboxGroup },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: Array as PropType<any[]>, default: () => [] },
    options: { type: Array as PropType<any[]>, default: () => [] },
    disabled: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    stacked: { type: Boolean, default: false },
    errorMessage: { type: String, default: undefined },
    /**
     * Id of the rendered error text (EditFormInputs passes `${id}-error`); the
     * legacy fallback is `${id}_error` when it is not supplied.
     */
    errorId: { type: String, default: '' }
  },

  emits: ['update:modelValue', 'input', 'change'],

  data() {
    return {
      observer: null as MutationObserver | null
    };
  },

  computed: {
    // bootstrap-vue-next takes the option label from `text`; the server may send
    // `label` (shape from InputsBuilder) or `html` (colored badge).
    normalizedOptions(): any[] {
      return normalizeOptions(this.options);
    },

    htmlByValue(): Record<string, string> {
      const result: Record<string, string> = {};

      this.normalizedOptions.forEach((option: any) => {
        if (option && typeof option === 'object' && option.html) {
          result[this.normalizeValue(option.value)] = option.html;
        }
      });

      return result;
    }
  },

  watch: {
    errorMessage: 'onAriaPropsChange',
    errorId: 'onAriaPropsChange',
    id: 'onAriaPropsChange',
    required: 'onAriaPropsChange'
  },

  mounted() {
    // Deferred so bootstrap-vue-next has rendered its option inputs first.
    nextTick(() => {
      this.syncAria();
      this.startObserver();
    });
  },

  beforeUnmount() {
    this.stopObserver();
  },

  methods: {
    // PHP sends {html: '<span class="badge">…</span>', value} for a colored option.
    normalizeValue(value: unknown): string {
      return String(value ?? '');
    },

    handleInput(value: any[]): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
      this.$emit('change', value);
    },

    // bootstrap-vue-next renders the focusable checkbox inputs itself (one per
    // option) and the adapter template has no element of its own to bind to,
    // so the ARIA attributes are synced imperatively onto the rendered inputs.
    findCheckboxes(): HTMLInputElement[] {
      const el = (this.$refs.groupRef as any)?.$el as HTMLElement | undefined;

      return el ? Array.from(el.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')) : [];
    },

    syncAria(): void {
      const invalid = this.errorMessage ? 'true' : undefined;
      const describedBy = this.errorMessage && this.id ? this.errorId || `${this.id}_error` : undefined;
      const required = this.required ? 'true' : undefined;
      const attrs: Array<[string, string | undefined]> = [
        ['aria-invalid', invalid],
        ['aria-describedby', describedBy],
        ['aria-required', required]
      ];

      this.findCheckboxes().forEach(input => {
        attrs.forEach(([name, value]) => setAttr(input, name, value));
      });
    },

    // bootstrap-vue-next rebuilds the option inputs when the option list changes;
    // keep watching the group root so re-created inputs pick up the attributes.
    startObserver(): void {
      if (typeof MutationObserver === 'undefined') {
        return;
      }

      this.observer?.disconnect();

      const target = (this.$refs.groupRef as any)?.$el as HTMLElement | undefined;

      if (!target) {
        return;
      }

      this.observer = new MutationObserver(() => this.syncAria());
      this.observer.observe(target, { childList: true, subtree: true });
    },

    stopObserver(): void {
      this.observer?.disconnect();
      this.observer = null;
    },

    onAriaPropsChange(): void {
      this.syncAria();
      nextTick(() => this.syncAria());
    }
  }
});
</script>

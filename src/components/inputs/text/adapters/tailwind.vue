<template>
  <div>
    <label v-if="label" :for="id" class="block text-sm font-medium text-[color:var(--efi-color-text,#333)] mb-1">{{
      label
    }}</label>
    <!-- A password field: the reveal button is joined to the input (shared border, outer corners rounded). -->
    <div :class="revealable ? [sc('efi-input-group'), 'flex items-stretch'] : undefined">
      <input
        :id="id"
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :name="name"
        class="block w-full border px-3 py-2 text-sm shadow-sm bg-[color:var(--efi-color-surface,#fff)] text-[color:var(--efi-color-text,#333)] focus:outline-none focus:ring-2 focus:ring-blue-500"
        :aria-invalid="errorMessage ? 'true' : undefined"
        :aria-describedby="ariaDescribedby"
        :class="[
          revealable ? 'min-w-0 flex-1 rounded-s-md rounded-e-none' : 'rounded-md',
          errorMessage
            ? 'border-[color:var(--efi-color-danger,#dc3545)]'
            : 'border-[color:var(--efi-color-border,#ced4da)]'
        ]"
        @input="onInputEvent($event)"
        @change="onChangeEvent($event)"
      />
      <div v-if="revealable" :class="[sc('efi-input-group__append'), 'flex']">
        <button
          type="button"
          class="efi-password-reveal -ms-px inline-flex items-center justify-center rounded-s-none rounded-e-md border px-3 bg-[color:var(--efi-color-surface,#fff)] text-[color:var(--efi-color-text,#333)] disabled:opacity-50 border-[color:var(--efi-color-border,#ced4da)]"
          :disabled="disabled"
          :aria-label="revealLabel"
          :aria-controls="id"
          :title="revealLabel"
          @click="$emit('toggle-reveal')"
        >
          <reveal-icon :revealed="revealed" />
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import RevealIcon from '../RevealIcon.vue';
import { useShellClasses } from '../../../../composables/useShellClasses';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'TailwindTextInput',

  components: { RevealIcon },

  props: {
    ...baseAdapterProps,
    type: { type: String, default: 'text' },
    // A password field: the form asks the adapter for the reveal button joined to the input.
    revealable: { type: Boolean, default: false },
    revealed: { type: Boolean, default: false },
    revealLabel: { type: String, default: '' }
  },

  emits: [...baseAdapterEmits, 'toggle-reveal'],

  setup() {
    const { sc } = useShellClasses();

    return { sc };
  },

  methods: {
    handleInput(value: unknown): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
    },

    handleChange(value: unknown): void {
      this.$emit('change', value);
    },

    onInputEvent(event: Event): void {
      this.handleInput((event.target as HTMLInputElement).value);
    },

    onChangeEvent(event: Event): void {
      this.handleChange((event.target as HTMLInputElement).value);
    }
  }
});
</script>

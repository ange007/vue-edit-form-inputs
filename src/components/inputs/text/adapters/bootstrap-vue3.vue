<template>
  <!-- A password field: the reveal button sits in the input group's append, fused with the input. -->
  <b-input-group v-if="revealable">
    <b-form-input
      :id="id"
      :aria-describedby="ariaDescribedby"
      :type="type"
      :model-value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :name="name"
      :state="errorMessage ? false : null"
      @update:model-value="handleInput"
      @change="handleChange"
      @blur="handleBlur"
      @focus="handleFocus"
    />
    <template #append>
      <b-button
        variant="outline-secondary"
        class="efi-password-reveal"
        :disabled="disabled"
        :aria-label="revealLabel"
        :aria-controls="id"
        :title="revealLabel"
        @click="$emit('toggle-reveal')"
      >
        <reveal-icon :revealed="revealed" />
      </b-button>
    </template>
  </b-input-group>
  <b-form-input
    v-else
    :id="id"
    :aria-describedby="ariaDescribedby"
    :type="type"
    :model-value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :state="errorMessage ? false : null"
    @update:model-value="handleInput"
    @change="handleChange"
    @blur="handleBlur"
    @focus="handleFocus"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import RevealIcon from '../RevealIcon.vue';
// bootstrap-vue-next's package metadata does not resolve under this tsconfig (the export exists at runtime).
// @ts-expect-error — TS resolution gap only; BFormInput, BInputGroup and BButton exist at runtime.
import { BFormInput, BInputGroup, BButton } from 'bootstrap-vue-next';

export default defineComponent({
  name: 'BootstrapVue3TextInput',

  components: { BFormInput, BInputGroup, BButton, RevealIcon },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: [String, Number], default: '' },
    type: { type: String, default: 'text' },
    label: { type: String, default: '' },
    placeholder: { type: String, default: '' },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    name: { type: String, default: '' },
    errorMessage: { type: String, default: '' },
    ariaDescribedby: { type: String, default: undefined },
    // A password field: the form asks the adapter for the reveal button inside the field.
    revealable: { type: Boolean, default: false },
    revealed: { type: Boolean, default: false },
    revealLabel: { type: String, default: '' }
  },

  emits: ['update:modelValue', 'input', 'change', 'blur', 'focus', 'toggle-reveal'],

  methods: {
    handleInput(value: string | number): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
    },

    handleChange(value: string | number): void {
      this.$emit('change', value);
    },

    handleBlur(event: Event): void {
      this.$emit('blur', event);
    },

    handleFocus(event: Event): void {
      this.$emit('focus', event);
    }
  }
});
</script>

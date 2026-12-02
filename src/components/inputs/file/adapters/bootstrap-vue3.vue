<template>
  <b-form-file
    :id="id"
    ref="control"
    :model-value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :required="required"
    :name="name"
    :accept="accept"
    :multiple="multiple"
    :state="errorMessage ? false : null"
    @update:model-value="handleInput"
    @change="handleChange"
  />
</template>

<script lang="ts">
import { defineComponent, ref, type PropType } from 'vue';
import { useDescribedByOn } from '../../../../composables/adapterHelpers';
// bootstrap-vue-next's package metadata does not resolve under this tsconfig (the export exists at runtime).
// @ts-expect-error — TS resolution gap only; BFormFile exists at runtime.
import { BFormFile } from 'bootstrap-vue-next';

export default defineComponent({
  name: 'BootstrapVue3FileInput',

  components: { BFormFile },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: [Object, Array] as PropType<File | File[] | null>, default: null },
    label: { type: String, default: '' },
    placeholder: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    accept: { type: String, default: undefined },
    multiple: { type: Boolean, default: false },
    errorMessage: { type: String, default: undefined },
    ariaDescribedby: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'input', 'change'],

  setup(props) {
    // BFormFile keeps its focusable part (the Browse button) inside; the hidden file input it spreads attrs on is not focusable.
    const control = ref();

    useDescribedByOn(control, 'button', () => props.ariaDescribedby);

    return { control };
  },

  methods: {
    handleInput(value: File | File[] | null): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
    },

    handleChange(value: File | File[] | null): void {
      this.$emit('change', value);
    }
  }
});
</script>

<template>
  <b-form-spinbutton
    :id="id"
    ref="control"
    :model-value="modelValue"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :wrap="wrap"
    :vertical="vertical"
    :state="errorMessage ? false : null"
    @update:model-value="handleInput"
  />
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue';
import { useDescribedByOn } from '../../../../composables/adapterHelpers';
// bootstrap-vue-next's package metadata does not resolve under this tsconfig (the export exists at runtime).
// @ts-expect-error — TS resolution gap only; BFormSpinbutton exists at runtime.
import { BFormSpinbutton } from 'bootstrap-vue-next';

export default defineComponent({
  name: 'BootstrapVue3SpinNumberInput',

  components: { BFormSpinbutton },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: Number, default: 0 },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    step: { type: Number, default: 1 },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    wrap: { type: Boolean, default: false },
    vertical: { type: Boolean, default: false },
    errorMessage: { type: String, default: undefined },
    ariaDescribedby: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'input', 'change'],

  setup(props) {
    // The element with role=spinbutton is the control; BFormSpinbutton would put the attribute on its group wrapper.
    const control = ref();

    useDescribedByOn(control, '[role="spinbutton"]', () => props.ariaDescribedby);

    return { control };
  },

  methods: {
    handleInput(value: number): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
      this.$emit('change', value);
    }
  }
});
</script>

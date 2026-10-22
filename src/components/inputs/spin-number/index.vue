<template>
  <component
    :is="adapterComponent"
    v-if="adapterComponent"
    :id="inputId"
    :model-value="modelValue"
    :min="min"
    :max="max"
    :step="step"
    :precision="precision"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :placeholder="placeholder"
    :error-message="errorMessage"
    @update:modelValue="handleInput"
    @change="handleChange"
  />
  <input
    v-else
    :id="inputId"
    type="number"
    :value="modelValue"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    @input="handleInputEvent"
    @change="handleChangeEvent"
  />
</template>

<script lang="ts">
import { defineComponent, defineAsyncComponent } from 'vue';
const BootstrapSpinNumberInput = defineAsyncComponent(() => import('./adapters/bootstrap-vue.vue'));
const VuetifySpinNumberInput = defineAsyncComponent(() => import('./adapters/vuetify.vue'));
const TailwindSpinNumberInput = defineAsyncComponent(() => import('./adapters/tailwind.vue'));
import { baseInputProps, generateInputId } from '../../../composables/baseInput';

// bootstrap-vue-next / Vuetify 3 adapters import the REAL framework packages (incl. their CSS
// side-effect imports). Loading them lazily keeps them out of the bundle/test-collection graph
// entirely for hosts that never select these adapters — a static top-level import would force
// every consumer of this input to pull in both frameworks' runtime + CSS regardless of use.
const Bootstrap3SpinNumberInput = defineAsyncComponent(() => import('./adapters/bootstrap-vue3.vue'));
const Vuetify3SpinNumberInput = defineAsyncComponent(() => import('./adapters/vuetify3.vue'));

export default defineComponent({
  name: 'SpinNumberInput',

  components: {
    BootstrapSpinNumberInput,
    Bootstrap3SpinNumberInput,
    VuetifySpinNumberInput,
    Vuetify3SpinNumberInput,
    TailwindSpinNumberInput
  },

  props: {
    ...baseInputProps,
    min: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    step: { type: [Number, String], default: 1 },
    precision: { type: Number, default: undefined }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  data() {
    return {
      inputId: this.id || generateInputId(),
      availableAdapters: {
        bootstrap: BootstrapSpinNumberInput,
        bootstrap3: Bootstrap3SpinNumberInput,
        vuetify: VuetifySpinNumberInput,
        vuetify3: Vuetify3SpinNumberInput,
        tailwind: TailwindSpinNumberInput
      }
    };
  },

  computed: {
    adapterComponent() {
      const adapters = this.availableAdapters;

      return adapters[this.adapter as keyof typeof adapters] || null;
    }
  },

  methods: {
    handleInput(value: any) {
      this.$emit('update:modelValue', value);
    },
    handleChange(value: any) {
      this.$emit('change', value);
    },
    handleInputEvent(event: Event) {
      this.handleInput((event.target as HTMLInputElement).value);
    },
    handleChangeEvent(event: Event) {
      this.handleChange((event.target as HTMLInputElement).value);
    }
  }
});
</script>

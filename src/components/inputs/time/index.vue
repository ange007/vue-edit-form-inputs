<template>
  <component
    :is="adapterComponent"
    v-if="adapterComponent"
    :id="inputId"
    :model-value="modelValue"
    :min="min"
    :max="max"
    :step="step"
    :locale="locale"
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
    type="time"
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
const BootstrapTimeInput = defineAsyncComponent(() => import('./adapters/bootstrap-vue.vue'));
const VuetifyTimeInput = defineAsyncComponent(() => import('./adapters/vuetify.vue'));
const TailwindTimeInput = defineAsyncComponent(() => import('./adapters/tailwind.vue'));
import { baseInputProps, generateInputId } from '../../../composables/baseInput';

// bootstrap-vue-next / Vuetify 3 adapters import the REAL framework packages (incl. their CSS
// side-effect imports). Loading them lazily keeps them out of the bundle/test-collection graph
// entirely for hosts that never select these adapters — a static top-level import would force
// every consumer of this input to pull in both frameworks' runtime + CSS regardless of use.
const Bootstrap3TimeInput = defineAsyncComponent(() => import('./adapters/bootstrap-vue3.vue'));
const Vuetify3TimeInput = defineAsyncComponent(() => import('./adapters/vuetify3.vue'));

export default defineComponent({
  name: 'TimeInput',

  components: {
    BootstrapTimeInput,
    Bootstrap3TimeInput,
    VuetifyTimeInput,
    Vuetify3TimeInput,
    TailwindTimeInput
  },

  props: {
    ...baseInputProps,
    min: { type: String, default: undefined },
    max: { type: String, default: undefined },
    step: { type: [String, Number], default: undefined },
    locale: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  data() {
    return {
      inputId: this.id || generateInputId(),
      availableAdapters: {
        bootstrap: BootstrapTimeInput,
        bootstrap3: Bootstrap3TimeInput,
        vuetify: VuetifyTimeInput,
        vuetify3: Vuetify3TimeInput,
        tailwind: TailwindTimeInput,
        native: null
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
      this.$emit('input', value);
    },

    handleChange(value: any) {
      this.$emit('change', value);
    },

    handleInputEvent(event: Event) {
      const target = event.target as HTMLInputElement;

      this.handleInput(target.value);
    },

    handleChangeEvent(event: Event) {
      const target = event.target as HTMLInputElement;

      this.handleChange(target.value);
    }
  }
});
</script>

<template>
  <component
    :is="adapterComponent"
    v-if="adapterComponent"
    :id="inputId"
    :model-value="modelValue"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :error-message="errorMessage"
    @update:modelValue="handleInput"
    @change="handleChange"
  />
  <input
    v-else
    :id="inputId"
    type="range"
    :value="modelValue"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    @input="handleInputEvent"
    @change="handleChangeEvent"
  />
</template>

<script lang="ts">
import { defineComponent, defineAsyncComponent } from 'vue';
const BootstrapRangeInput = defineAsyncComponent(() => import('./adapters/bootstrap-vue.vue'));
const VuetifyRangeInput = defineAsyncComponent(() => import('./adapters/vuetify.vue'));
const TailwindRangeInput = defineAsyncComponent(() => import('./adapters/tailwind.vue'));
import { baseInputProps, generateInputId } from '../../../composables/baseInput';

// bootstrap-vue-next / Vuetify 3 adapters import the REAL framework packages (incl. their CSS
// side-effect imports). Loading them lazily keeps them out of the bundle/test-collection graph
// entirely for hosts that never select these adapters — a static top-level import would force
// every consumer of this input to pull in both frameworks' runtime + CSS regardless of use.
const Bootstrap3RangeInput = defineAsyncComponent(() => import('./adapters/bootstrap-vue3.vue'));
const Vuetify3RangeInput = defineAsyncComponent(() => import('./adapters/vuetify3.vue'));

export default defineComponent({
  name: 'RangeInput',
  components: {
    BootstrapRangeInput,
    Bootstrap3RangeInput,
    VuetifyRangeInput,
    Vuetify3RangeInput,
    TailwindRangeInput
  },

  props: {
    ...baseInputProps,
    min: { type: [Number, String], default: 0 },
    max: { type: [Number, String], default: 100 },
    step: { type: [Number, String], default: 1 }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  data() {
    return {
      inputId: this.id || generateInputId(),
      availableAdapters: {
        bootstrap: BootstrapRangeInput,
        bootstrap3: Bootstrap3RangeInput,
        vuetify: VuetifyRangeInput,
        vuetify3: Vuetify3RangeInput,
        tailwind: TailwindRangeInput,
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

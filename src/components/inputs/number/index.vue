<template>
  <!-- Use adapter if available, otherwise use native HTML input -->
  <component
    :is="adapterComponent"
    v-if="adapterComponent"
    :id="inputId"
    :model-value="modelValue"
    :min="min"
    :max="max"
    :step="step"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :precision="precision"
    :error-message="errorMessage"
    @update:modelValue="handleInput"
    @change="handleChange"
  />
  <!-- Fallback to native HTML input -->
  <input
    v-else
    :id="inputId"
    type="number"
    :value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :min="min"
    :max="max"
    :step="step"
    @input="handleNativeInput"
    @change="handleNativeChange"
  />
</template>

<script lang="ts">
import { defineComponent, defineAsyncComponent } from 'vue';
import NativeAdapter from './adapters/native.vue';
const BootstrapAdapter = defineAsyncComponent(() => import('./adapters/bootstrap-vue.vue'));
const VuetifyAdapter = defineAsyncComponent(() => import('./adapters/vuetify.vue'));
const TailwindAdapter = defineAsyncComponent(() => import('./adapters/tailwind.vue'));
import { baseInputProps, generateInputId } from '../../../composables/baseInput';

// bootstrap-vue-next / Vuetify 3 adapters import the REAL framework packages (incl. their CSS
// side-effect imports). Loading them lazily keeps them out of the bundle/test-collection graph
// entirely for hosts that never select these adapters — a static top-level import would force
// every consumer of this input to pull in both frameworks' runtime + CSS regardless of use.
const Bootstrap3Adapter = defineAsyncComponent(() => import('./adapters/bootstrap-vue3.vue'));
const Vuetify3Adapter = defineAsyncComponent(() => import('./adapters/vuetify3.vue'));

export default defineComponent({
  name: 'NumberInput',

  components: {
    NativeAdapter,
    BootstrapAdapter,
    Bootstrap3Adapter,
    VuetifyAdapter,
    Vuetify3Adapter,
    TailwindAdapter
  },

  props: {
    ...baseInputProps,
    min: {
      type: Number,
      default: undefined
    },
    max: {
      type: Number,
      default: undefined
    },
    step: {
      type: [Number, String],
      default: 1
    },
    precision: {
      type: Number,
      default: undefined
    }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  data() {
    return {
      inputId: this.id || generateInputId(),
      availableAdapters: {
        native: NativeAdapter,
        bootstrap: BootstrapAdapter,
        bootstrap3: Bootstrap3Adapter,
        vuetify: VuetifyAdapter,
        vuetify3: Vuetify3Adapter,
        tailwind: TailwindAdapter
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
    handleInput(value: number | string | null) {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
    },

    handleChange(value: number | string | null) {
      this.$emit('change', value);
    },

    handleNativeInput(event: Event) {
      const target = event.target as HTMLInputElement;
      const value = target.value === '' ? null : Number(target.value);

      this.handleInput(value);
    },

    handleNativeChange(event: Event) {
      const target = event.target as HTMLInputElement;
      const value = target.value === '' ? null : Number(target.value);

      this.handleChange(value);
    }
  }
});
</script>

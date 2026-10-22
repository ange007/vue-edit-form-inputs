<template>
  <component
    :is="adapterComponent"
    v-if="adapterComponent"
    :id="inputId"
    :model-value="modelValue"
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
    type="color"
    :value="modelValue"
    :disabled="disabled"
    @input="handleInputEvent"
    @change="handleChangeEvent"
  />
</template>

<script lang="ts">
import { defineComponent, defineAsyncComponent } from 'vue';
const BootstrapColorInput = defineAsyncComponent(() => import('./adapters/bootstrap-vue.vue'));
const VuetifyColorInput = defineAsyncComponent(() => import('./adapters/vuetify.vue'));
const TailwindColorInput = defineAsyncComponent(() => import('./adapters/tailwind.vue'));
import { baseInputProps, generateInputId } from '../../../composables/baseInput';

// bootstrap-vue-next / Vuetify 3 adapters import the REAL framework packages (incl. their CSS
// side-effect imports). Loading them lazily keeps them out of the bundle/test-collection graph
// entirely for hosts that never select these adapters — a static top-level import would force
// every consumer of this input to pull in both frameworks' runtime + CSS regardless of use.
const Bootstrap3ColorInput = defineAsyncComponent(() => import('./adapters/bootstrap-vue3.vue'));
const Vuetify3ColorInput = defineAsyncComponent(() => import('./adapters/vuetify3.vue'));

export default defineComponent({
  name: 'ColorInput',
  components: {
    BootstrapColorInput,
    Bootstrap3ColorInput,
    VuetifyColorInput,
    Vuetify3ColorInput,
    TailwindColorInput
  },

  props: {
    ...baseInputProps
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  data() {
    return {
      inputId: this.id || generateInputId(),
      availableAdapters: {
        bootstrap: BootstrapColorInput,
        bootstrap3: Bootstrap3ColorInput,
        vuetify: VuetifyColorInput,
        vuetify3: Vuetify3ColorInput,
        tailwind: TailwindColorInput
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

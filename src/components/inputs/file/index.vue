<template>
  <component
    :is="adapterComponent"
    v-if="adapterComponent"
    :id="inputId"
    :model-value="modelValue"
    :multiple="multiple"
    :accept="accept"
    :disabled="disabled"
    :required="required"
    :error-message="errorMessage"
    @update:modelValue="handleInput"
    @change="handleChange"
  />
  <input
    v-else
    :id="inputId"
    type="file"
    :accept="accept"
    :multiple="multiple"
    :disabled="disabled"
    :required="required"
    @change="handleFileChange"
  />
</template>

<script lang="ts">
import { defineComponent, defineAsyncComponent } from 'vue';
const BootstrapFileInput = defineAsyncComponent(() => import('./adapters/bootstrap-vue.vue'));
const VuetifyFileInput = defineAsyncComponent(() => import('./adapters/vuetify.vue'));
const TailwindFileInput = defineAsyncComponent(() => import('./adapters/tailwind.vue'));
import { baseInputProps, generateInputId } from '../../../composables/baseInput';

// bootstrap-vue-next / Vuetify 3 adapters import the REAL framework packages (incl. their CSS
// side-effect imports). Loading them lazily keeps them out of the bundle/test-collection graph
// entirely for hosts that never select these adapters — a static top-level import would force
// every consumer of this input to pull in both frameworks' runtime + CSS regardless of use.
const Bootstrap3Adapter = defineAsyncComponent(() => import('./adapters/bootstrap-vue3.vue'));
const Vuetify3Adapter = defineAsyncComponent(() => import('./adapters/vuetify3.vue'));

export default defineComponent({
  name: 'FileInput',
  components: {
    BootstrapFileInput,
    Bootstrap3Adapter,
    VuetifyFileInput,
    Vuetify3Adapter,
    TailwindFileInput
  },

  props: {
    ...baseInputProps,
    multiple: { type: Boolean, default: false },
    accept: { type: String, default: '' }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  data() {
    return {
      inputId: this.id || generateInputId(),
      availableAdapters: {
        bootstrap: BootstrapFileInput,
        bootstrap3: Bootstrap3Adapter,
        vuetify: VuetifyFileInput,
        vuetify3: Vuetify3Adapter,
        tailwind: TailwindFileInput,
        native: null
      }
    };
  },

  computed: {
    adapterComponent(): unknown {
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
    handleFileChange(event: Event) {
      const files = (event.target as HTMLInputElement).files;
      const value = this.multiple ? files : files?.[0];

      this.handleInput(value);
      this.handleChange(value);
    }
  }
});
</script>

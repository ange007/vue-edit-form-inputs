<!-- eslint-disable vue/valid-v-slot -->
<template>
  <div>
    <!-- Use adapter (handles multiLang internally if enabled) -->
    <component
      :is="adapterComponent"
      v-if="adapterComponent"
      :id="inputId"
      :model-value="modelValue"
      :type="type"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :min-length="minLength"
      :max-length="maxLength"
      :pattern="pattern"
      :autocomplete="autocomplete"
      :trim="trim"
      :error-message="errorMessage"
      :multi-lang="multiLang"
      :current-language="currentLanguage"
      :available-languages="availableLanguages"
      :language-selector-position="languageSelectorPosition"
      @update:modelValue="handleInput"
      @change="handleChange"
      @update:currentLanguage="$emit('update:currentLanguage', $event)"
    />

    <!-- Fallback: native HTML without multiLang -->
    <input
      v-else
      :id="inputId"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :minlength="minLength"
      :maxlength="maxLength"
      :pattern="pattern"
      :autocomplete="autocomplete"
      @input="handleInputEvent"
      @change="handleChangeEvent"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent, defineAsyncComponent, type PropType } from 'vue';
import NativeAdapter from './adapters/native.vue';
// bootstrap-vue (Vue 2) and Vuetify 2 adapters reference components that DON'T exist in
// bootstrap-vue-next (e.g. `<b-form-datepicker>`, `<b-card>`) — Vue 2's BootstrapVue ships them,
// bootstrap-vue-next dropped some (datepicker, card-sub-title, sidebar, …). Loading these
// adapters eagerly breaks the Vue 3 production build: the template references an unregistered
// component and Vite's SFC parser dies even if the component is never rendered. Lazy import
// keeps them out of the bundle entirely for Vue 3 hosts — the same logic that already gates the
// bootstrap-vue-next / Vuetify 3 adapters below.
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
  name: 'TextInput',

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
    type: {
      type: String,
      default: 'text',
      validator: (value: string) => ['text', 'email', 'password', 'tel', 'url', 'search', 'number'].includes(value)
    },
    minLength: {
      type: Number,
      default: undefined
    },
    maxLength: {
      type: Number,
      default: undefined
    },
    pattern: {
      type: String,
      default: undefined
    },
    autocomplete: {
      type: String,
      default: undefined
    },
    trim: {
      type: Boolean,
      default: false
    },
    multiLang: {
      type: Boolean,
      default: false
    },
    currentLanguage: {
      type: String,
      default: 'en'
    },
    availableLanguages: {
      type: Array,
      default: () => ['en', 'uk']
    },
    languageSelectorPosition: {
      type: String as PropType<'prepend' | 'append' | 'top' | 'bottom'>,
      default: 'append',
      validator: (value: string) => ['prepend', 'append', 'top', 'bottom', 'none'].includes(value)
    }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error', 'update:currentLanguage'],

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
    adapterComponent(): unknown {
      const adapters = this.availableAdapters;

      return adapters[this.adapter as keyof typeof adapters] || null;
    }
  },

  methods: {
    handleInput(value: string | Record<string, string>): void {
      this.$emit('update:modelValue', value);
    },

    handleChange(value: string | Record<string, string>): void {
      this.$emit('change', value);
    },

    handleInputEvent(event: Event): void {
      const target = event.target as HTMLInputElement;

      this.handleInput(target.value);
    },

    handleChangeEvent(event: Event): void {
      const target = event.target as HTMLInputElement;

      this.handleChange(target.value);
    }
  }
});
</script>

<template>
  <!-- Bootstrap/custom adapter: handles date, date-range (two pickers), etc. -->
  <component
    :is="adapterComponent"
    v-if="adapterComponent && type !== 'date-time'"
    :id="inputId"
    :model-value="modelValue"
    :type="type"
    :range="effectiveRange"
    :min="min"
    :max="max"
    :locale="locale"
    :clearable="clearable"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :placeholder="placeholder"
    :error-message="errorMessage"
    @update:modelValue="handleInput"
    @input="handleInput"
    @change="handleChange"
  />
  <!-- Native fallback:
       date-range → two <input type="date"> is impractical, use single date as best effort
       date-time  → <input type="datetime-local"> (built-in browser UI)
  -->
  <input
    v-else
    :id="inputId"
    :type="nativeType"
    :value="nativeValue"
    :min="min"
    :max="max"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    @input="handleInputEvent"
    @change="handleChangeEvent"
  />
</template>

<script lang="ts">
import { defineComponent, defineAsyncComponent } from 'vue';
const BootstrapDateInput = defineAsyncComponent(() => import('./adapters/bootstrap-vue.vue'));
const VuetifyDateInput = defineAsyncComponent(() => import('./adapters/vuetify.vue'));
const TailwindDateInput = defineAsyncComponent(() => import('./adapters/tailwind.vue'));
import { baseInputProps, generateInputId } from '../../../composables/baseInput';

// bootstrap-vue-next / Vuetify 3 adapters import the REAL framework packages (incl. their CSS
// side-effect imports). Loading them lazily keeps them out of the bundle/test-collection graph
// entirely for hosts that never select these adapters — a static top-level import would force
// every consumer of this input to pull in both frameworks' runtime + CSS regardless of use.
const Bootstrap3Adapter = defineAsyncComponent(() => import('./adapters/bootstrap-vue3.vue'));
const Vuetify3Adapter = defineAsyncComponent(() => import('./adapters/vuetify3.vue'));

export default defineComponent({
  name: 'DateInput',

  components: {
    BootstrapDateInput,
    Bootstrap3Adapter,
    VuetifyDateInput,
    Vuetify3Adapter,
    TailwindDateInput
  },

  props: {
    ...baseInputProps,
    type: {
      type: String,
      default: 'date',
      validator: (value: string) => {
        const validTypes = ['date', 'month', 'week', 'date-range', 'date-time'];

        return validTypes.includes(value);
      }
    },
    range: {
      type: Boolean,
      default: false
    },
    min: {
      type: String,
      default: undefined
    },
    max: {
      type: String,
      default: undefined
    },
    locale: {
      type: String,
      default: undefined
    },
    clearable: {
      type: Boolean,
      default: false
    }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  data() {
    return {
      inputId: this.id || generateInputId(),
      availableAdapters: {
        bootstrap: BootstrapDateInput,
        bootstrap3: Bootstrap3Adapter,
        vuetify: VuetifyDateInput,
        vuetify3: Vuetify3Adapter,
        tailwind: TailwindDateInput,
        native: null
      }
    };
  },

  computed: {
    adapterComponent() {
      const adapters = this.availableAdapters;

      return adapters[this.adapter as keyof typeof adapters] || null;
    },

    // date-range type implicitly means range mode even without explicit range: true prop
    effectiveRange(): boolean {
      return this.range || this.type === 'date-range';
    },

    // For native <input> fallback: map our types to valid HTML input types
    nativeType(): string {
      if (this.type === 'date-time') {
return 'datetime-local';
}

      if (this.type === 'date-range') {
return 'date';
} // best effort — single picker

      return this.type;
    },

    // For date-range range value {start, end} extract start for native fallback
    nativeValue(): string {
      if (this.type === 'date-range' && typeof this.modelValue === 'object' && this.modelValue) {
        return (this.modelValue as any).start || '';
      }

      return typeof this.modelValue === 'string' ? this.modelValue : '';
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

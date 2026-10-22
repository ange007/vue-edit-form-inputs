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
  <div v-else class="form-check form-switch">
    <input
      :id="inputId"
      type="checkbox"
      :checked="modelValue"
      :disabled="disabled"
      class="form-check-input"
      role="switch"
      @change="handleChange"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent, defineAsyncComponent } from 'vue';
const BootstrapSwitchInput = defineAsyncComponent(() => import('./adapters/bootstrap-vue.vue'));
const VuetifySwitchInput = defineAsyncComponent(() => import('./adapters/vuetify.vue'));
const TailwindSwitchInput = defineAsyncComponent(() => import('./adapters/tailwind.vue'));
import { baseInputProps, generateInputId } from '../../../composables/baseInput';

// bootstrap-vue-next / Vuetify 3 adapters import the REAL framework packages (incl. their CSS
// side-effect imports). Loading them lazily keeps them out of the bundle/test-collection graph
// entirely for hosts that never select these adapters — a static top-level import would force
// every consumer of this input to pull in both frameworks' runtime + CSS regardless of use.
const Bootstrap3SwitchInput = defineAsyncComponent(() => import('./adapters/bootstrap-vue3.vue'));
const Vuetify3SwitchInput = defineAsyncComponent(() => import('./adapters/vuetify3.vue'));

export default defineComponent({
  name: 'SwitchInput',

  components: {
    BootstrapSwitchInput,
    Bootstrap3SwitchInput,
    VuetifySwitchInput,
    Vuetify3SwitchInput,
    TailwindSwitchInput
  },

  props: {
    ...baseInputProps
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  data() {
    return {
      inputId: this.id || generateInputId(),
      availableAdapters: {
        bootstrap: BootstrapSwitchInput,
        bootstrap3: Bootstrap3SwitchInput,
        vuetify: VuetifySwitchInput,
        vuetify3: Vuetify3SwitchInput,
        tailwind: TailwindSwitchInput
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
    handleInput(value: boolean) {
      this.$emit('update:modelValue', value);
    },

    handleChange(eventOrValue: any) {
      // Native DOM event (checkbox @change) has event.target.checked.
      // Bootstrap Vue / Vuetify emit the boolean value directly.
      let checked: boolean;
      const isNativeEvent = eventOrValue && typeof eventOrValue === 'object' && eventOrValue.target;

      if (isNativeEvent) {
        checked = (eventOrValue.target as HTMLInputElement).checked;
      } else {
        checked = Boolean(eventOrValue);
      }

      // Native fallback path: emit modelValue too (no separate handleInput called).
      // Adapter path: handleInput already fired update:modelValue — only emit change here.
      if (isNativeEvent) {
        this.$emit('update:modelValue', checked);
      }

      this.$emit('change', checked);
    }
  }
});
</script>

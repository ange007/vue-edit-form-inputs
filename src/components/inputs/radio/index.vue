<template>
  <component
    :is="adapterComponent"
    v-if="adapterComponent"
    :model-value="modelValue"
    :options="items"
    v-bind="$attrs"
    @update:modelValue="handleInput"
    @change="handleChange"
  />
  <div
    v-else
    class="radio-group"
  >
    <div
      v-for="(option, index) in items"
      :key="index"
      class="form-check"
    >
      <input
        :id="`${inputId}_${index}`"
        type="radio"
        class="form-check-input"
        :name="name"
        :value="option.value"
        :disabled="disabled || option.disabled"
        :checked="modelValue === option.value"
        @change="handleChange({ target: { value: option.value } })"
      />
      <label :for="`${inputId}_${index}`" class="form-check-label">
        {{ option.text }}
      </label>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, defineAsyncComponent, type PropType } from 'vue';
const BootstrapRadioInput = defineAsyncComponent(() => import('./adapters/bootstrap-vue.vue'));
const VuetifyRadioInput = defineAsyncComponent(() => import('./adapters/vuetify.vue'));
const TailwindRadioInput = defineAsyncComponent(() => import('./adapters/tailwind.vue'));
import { baseInputProps, generateInputId } from '../../../composables/baseInput';

// bootstrap-vue-next / Vuetify 3 adapters import the REAL framework packages (incl. their CSS
// side-effect imports). Loading them lazily keeps them out of the bundle/test-collection graph
// entirely for hosts that never select these adapters — a static top-level import would force
// every consumer of this input to pull in both frameworks' runtime + CSS regardless of use.
const Bootstrap3RadioInput = defineAsyncComponent(() => import('./adapters/bootstrap-vue3.vue'));
const Vuetify3RadioInput = defineAsyncComponent(() => import('./adapters/vuetify3.vue'));

type RadioOption = { value: string | number | boolean; text: string; disabled?: boolean };

export default defineComponent({
  name: 'RadioInput',

  components: {
    BootstrapRadioInput,
    Bootstrap3RadioInput,
    VuetifyRadioInput,
    Vuetify3RadioInput,
    TailwindRadioInput
  },

  props: {
    ...baseInputProps,
    items: {
      type: Array as PropType<RadioOption[]>,
      default: () => []
    }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  data() {
    return {
      inputId: this.id || generateInputId(),
      availableAdapters: {
        bootstrap: BootstrapRadioInput,
        bootstrap3: Bootstrap3RadioInput,
        vuetify: VuetifyRadioInput,
        vuetify3: Vuetify3RadioInput,
        tailwind: TailwindRadioInput,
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

    handleChange(event: any) {
      const value = event.target?.value ?? event;

      this.$emit('update:modelValue', value);
      this.$emit('change', value);
    }
  }
});
</script>

<style scoped>
.radio-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
</style>

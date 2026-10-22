<template>
  <!-- Single checkbox with adapter support -->
  <component
    :is="adapterComponent"
    v-if="!choiceOptions && adapterComponent"
    :id="inputId"
    :model-value="modelValue"
    :name="name"
    :disabled="disabled"
    :required="required"
    :error-message="errorMessage"
    :is-switch="isSwitch"
    :indeterminate="indeterminate"
    @update:modelValue="handleInput"
    @change="handleChange"
  />

  <!-- Single checkbox fallback (native HTML) -->
  <input
    v-else-if="!choiceOptions"
    :id="inputId"
    type="checkbox"
    :name="name"
    :disabled="disabled"
    :required="required"
    :checked="isChecked"
    @change="handleNativeChange"
  />

  <!-- Checkbox group with adapter support -->
  <div
    v-else
    class="checkbox-group"
    :class="{ inline, 'button-style': buttonStyle }"
  >
    <div
      v-for="(option, index) in choiceOptions"
      :key="index"
      class="form-check"
      :class="{ 'form-check-inline': inline }"
    >
      <input
        :id="`${inputId}_${index}`"
        type="checkbox"
        class="form-check-input"
        :name="name"
        :value="option.value"
        :disabled="option.disabled"
        :checked="isOptionChecked(option.value)"
        @change="handleOptionChange(option.value, $event)"
      />
      <label :for="`${inputId}_${index}`" class="form-check-label">
        {{ option.text }}
      </label>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, defineAsyncComponent, type PropType } from 'vue';
const BootstrapCheckboxAdapter = defineAsyncComponent(() => import('./adapters/bootstrap-vue.vue'));
const VuetifyCheckboxAdapter = defineAsyncComponent(() => import('./adapters/vuetify.vue'));
const TailwindCheckboxAdapter = defineAsyncComponent(() => import('./adapters/tailwind.vue'));
import { baseInputProps, generateInputId } from '../../../composables/baseInput';

// bootstrap-vue-next / Vuetify 3 adapters import the REAL framework packages (incl. their CSS
// side-effect imports). Loading them lazily keeps them out of the bundle/test-collection graph
// entirely for hosts that never select these adapters — a static top-level import would force
// every consumer of this input to pull in both frameworks' runtime + CSS regardless of use.
const Bootstrap3CheckboxAdapter = defineAsyncComponent(() => import('./adapters/bootstrap-vue3.vue'));
const Vuetify3CheckboxAdapter = defineAsyncComponent(() => import('./adapters/vuetify3.vue'));

export default defineComponent({
  name: 'CheckboxInput',

  components: {
    BootstrapCheckboxAdapter,
    Bootstrap3CheckboxAdapter,
    VuetifyCheckboxAdapter,
    Vuetify3CheckboxAdapter,
    TailwindCheckboxAdapter
  },

  props: {
    ...baseInputProps,
    isSwitch: {
      type: Boolean,
      default: false
    },
    inline: {
      type: Boolean,
      default: false
    },
    buttonStyle: {
      type: Boolean,
      default: false
    },
    buttonVariant: {
      type: String,
      default: 'secondary'
    },
    items: {
      // Array of choices (multi-checkbox grid). Single checkbox if empty/undefined.
      type: Array,
      default: undefined
    },
    indeterminate: {
      type: Boolean,
      default: false
    }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  data() {
    return {
      inputId: this.id || generateInputId(),
      availableAdapters: {
        bootstrap: BootstrapCheckboxAdapter,
        bootstrap3: Bootstrap3CheckboxAdapter,
        vuetify: VuetifyCheckboxAdapter,
        vuetify3: Vuetify3CheckboxAdapter,
        tailwind: TailwindCheckboxAdapter
      }
    };
  },

  computed: {
    adapterComponent() {
      const adapters = this.availableAdapters;

      return adapters[this.adapter as keyof typeof adapters] || null;
    },

    choiceOptions(): any[] | undefined {
      return Array.isArray(this.items) ? this.items as any[] : undefined;
    },

    isChecked() {
      if (Array.isArray(this.modelValue)) {
        return false;
      }

      return Boolean(this.modelValue);
    }
  },

  methods: {
    isOptionChecked(optionValue: any) {
      if (Array.isArray(this.modelValue)) {
        return this.modelValue.includes(optionValue);
      }

      return false;
    },

    handleInput(value: any) {
      this.$emit('update:modelValue', value);
    },

    handleChange(value: any) {
      this.$emit('change', value);
    },

    handleNativeChange(event: Event) {
      const checked = (event.target as HTMLInputElement).checked;

      this.$emit('update:modelValue', checked);
      this.$emit('change', checked);
    },

    handleOptionChange(optionValue: any, event: Event) {
      const target = event.target as HTMLInputElement;

      if (!Array.isArray(this.modelValue)) {
        return;
      }

      const newValue = [...this.modelValue];

      if (target.checked) {
        if (!newValue.includes(optionValue)) {
          newValue.push(optionValue);
        }
      } else {
        const index = newValue.indexOf(optionValue);

        if (index > -1) {
          newValue.splice(index, 1);
        }
      }

      this.handleChange(newValue);
    }
  }
});
</script>

<style scoped>
.checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.checkbox-group.inline {
  flex-direction: row;
  flex-wrap: wrap;
}

.checkbox-group.button-style {
  gap: 0;
}

.checkbox-group.button-style :deep(.btn) {
  margin: 0;
  border-radius: 0;
}

.checkbox-group.button-style :deep(.btn:first-child) {
  border-top-left-radius: 0.25rem;
  border-bottom-left-radius: 0.25rem;
}

.checkbox-group.button-style :deep(.btn:last-child) {
  border-top-right-radius: 0.25rem;
  border-bottom-right-radius: 0.25rem;
}
</style>

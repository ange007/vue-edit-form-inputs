<template>
  <!-- Adapter rendering (no checkAll support in adapter mode) -->
  <component
    :is="adapterComponent"
    v-if="adapterComponent"
    :id="inputId"
    :model-value="currentValue"
    :options="items"
    :disabled="disabled"
    :required="required"
    :name="name"
    :error-message="errorMessage"
    @update:modelValue="updateValue"
  />

  <!-- Native fallback (with checkAll support) -->
  <div v-else class="checkbox-group-wrapper">
    <!-- Select All Checkbox -->
    <div v-if="checkAll" class="form-check mb-2">
      <input
        type="checkbox"
        class="form-check-input"
        :checked="selectAll"
        :indeterminate="indeterminate"
        @change="toggleSelectAll"
      />
      <label class="form-check-label fw-bold">
        {{ selectAllLabel }}
      </label>
    </div>

    <!-- Checkboxes Group -->
    <div
      class="checkbox-group"
      :class="{ 'checkbox-group-inline': inline }"
    >
      <div
        v-for="(option, index) in items"
        :key="index"
        class="form-check"
        :class="{ 'form-check-inline': inline }"
      >
        <input
          :id="`checkbox-${index}`"
          type="checkbox"
          class="form-check-input"
          :value="option.value"
          :checked="isOptionSelected(option.value)"
          @change="onUpdateCheckboxValue"
        />
        <!-- PHP CheckBoxGroupInput can send {html: '…badge…', value} for colored badges -->
        <label
          v-if="option.html"
          :for="`checkbox-${index}`"
          class="form-check-label"
          v-html="option.html"
        ></label>
        <label v-else :for="`checkbox-${index}`" class="form-check-label">{{ option.text || option.label }}</label>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, defineAsyncComponent, type PropType } from 'vue';
const BootstrapCheckboxGroupAdapter = defineAsyncComponent(() => import('./adapters/bootstrap-vue.vue'));
const VuetifyCheckboxGroupAdapter = defineAsyncComponent(() => import('./adapters/vuetify.vue'));
const TailwindCheckboxGroupAdapter = defineAsyncComponent(() => import('./adapters/tailwind.vue'));
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { getEFITexts } from '../../../utils/localeTexts';

// bootstrap-vue-next / Vuetify 3 adapters import the REAL framework packages (incl. their CSS
// side-effect imports). Loading them lazily keeps them out of the bundle/test-collection graph
// entirely for hosts that never select these adapters — a static top-level import would force
// every consumer of this input to pull in both frameworks' runtime + CSS regardless of use.
const Bootstrap3CheckboxGroupAdapter = defineAsyncComponent(() => import('./adapters/bootstrap-vue3.vue'));
const Vuetify3CheckboxGroupAdapter = defineAsyncComponent(() => import('./adapters/vuetify3.vue'));

// PHP CheckBoxGroupInput may send { html, value } (colored badges) or { text/label, value }.
type CheckboxOption = { value: string; text?: string; label?: string; html?: string };

export default defineComponent({
  name: 'CheckboxGroupInput',

  components: {
    BootstrapCheckboxGroupAdapter,
    Bootstrap3CheckboxGroupAdapter,
    VuetifyCheckboxGroupAdapter,
    Vuetify3CheckboxGroupAdapter,
    TailwindCheckboxGroupAdapter
  },

  props: {
    ...baseInputProps,
    items: { type: Array as PropType<CheckboxOption[]>, default: () => [] },
    inline: { type: Boolean, default: false },
    checkAll: { type: Boolean, default: false },
    locale: { type: String, default: 'en' }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  data() {
    return {
      inputId: this.id || generateInputId(),
      selectAll: false,
      indeterminate: false,
      currentValue: [],
      availableAdapters: {
        bootstrap: BootstrapCheckboxGroupAdapter,
        bootstrap3: Bootstrap3CheckboxGroupAdapter,
        vuetify: VuetifyCheckboxGroupAdapter,
        vuetify3: Vuetify3CheckboxGroupAdapter,
        tailwind: TailwindCheckboxGroupAdapter
      }
    };
  },

  computed: {
    adapterComponent() {
      const adapters = this.availableAdapters;

      return adapters[this.adapter as keyof typeof adapters] || null;
    },

    selectAllLabel() {
      const texts = getEFITexts(this.locale).checkboxGroup;

      return this.selectAll ? texts.unselectAll : texts.selectAll;
    }
  },

  watch: {
    modelValue: {
      immediate: true,
      handler(newVal) {
        // Handle case when modelValue is a string (empty or default)
        const value = typeof newVal === 'string' ? [] : (newVal || []);

        this.currentValue = value;
        this.updateSelectAllState(value);
      }
    }
  },

  methods: {
    isOptionSelected(optionValue) {
      if (Array.isArray(this.currentValue)) {
        return this.currentValue.includes(optionValue);
      }

      return false;
    },

    onUpdateCheckboxValue(event) {
      const target = event.target;

      if (target.checked) {
        if (!this.currentValue.includes(target.value)) {
          this.currentValue.push(target.value);
        }
      } else {
        const index = this.currentValue.indexOf(target.value);

        if (index > -1) {
          this.currentValue.splice(index, 1);
        }
      }

      this.updateSelectAllState(this.currentValue);
      this.$emit('update:modelValue', this.currentValue);
    },

    updateValue(newVal) {
      this.currentValue = newVal;
      this.updateSelectAllState(newVal);
      this.$emit('update:modelValue', newVal);
    },

    toggleSelectAll(event) {
      const target = event.target;

      if (target.checked) {
        const allValues = this.items.map(opt => opt.value);

        this.currentValue = allValues;
        this.$emit('update:modelValue', allValues);
      } else {
        this.currentValue = [];
        this.$emit('update:modelValue', []);
      }
    },

    updateSelectAllState(values) {
      if (!values || values.length === 0) {
        this.selectAll = false;
        this.indeterminate = false;
      } else if (values.length === this.items.length) {
        this.selectAll = true;
        this.indeterminate = false;
      } else {
        this.selectAll = false;
        this.indeterminate = true;
      }
    }
  }
});
</script>

<style scoped>
.checkbox-group-wrapper {
  width: 100%;
}
</style>

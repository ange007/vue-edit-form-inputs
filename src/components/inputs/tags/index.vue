<template>
  <!-- Adapter rendering (richer UX: pill-style tags, keyboard nav) -->
  <component
    :is="adapterComponent"
    v-if="adapterComponent"
    :id="inputId"
    :model-value="modelValue"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :placeholder="placeholder"
    :name="name"
    :error-message="errorMessage"
    @update:modelValue="$emit('update:modelValue', $event)"
    @input="$emit('input', $event)"
    @change="$emit('change', $event)"
  />

  <!-- Native fallback: comma-separated plain text input -->
  <div v-else class="tags-input-wrapper">
    <input
      :value="tagsString"
      type="text"
      class="tags-input"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      @input="handleInput"
    />
    <div v-if="tagsArray.length > 0" class="tags-preview">
      <span
        v-for="(tag, index) in tagsArray"
        :key="index"
        class="tag-badge"
      >
        {{ tag }}
      </span>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, defineAsyncComponent } from 'vue';
const BootstrapTagsAdapter = defineAsyncComponent(() => import('./adapters/bootstrap-vue.vue'));
const VuetifyTagsAdapter = defineAsyncComponent(() => import('./adapters/vuetify.vue'));
const TailwindTagsAdapter = defineAsyncComponent(() => import('./adapters/tailwind.vue'));
import { baseInputProps, generateInputId } from '../../../composables/baseInput';

// bootstrap-vue-next / Vuetify 3 adapters import the REAL framework packages (incl. their CSS
// side-effect imports). Loading them lazily keeps them out of the bundle/test-collection graph
// entirely for hosts that never select these adapters — a static top-level import would force
// every consumer of this input to pull in both frameworks' runtime + CSS regardless of use.
const Bootstrap3TagsAdapter = defineAsyncComponent(() => import('./adapters/bootstrap-vue3.vue'));
const Vuetify3TagsAdapter = defineAsyncComponent(() => import('./adapters/vuetify3.vue'));

export default defineComponent({
  name: 'TagsInput',

  components: {
    BootstrapTagsAdapter,
    Bootstrap3TagsAdapter,
    VuetifyTagsAdapter,
    Vuetify3TagsAdapter,
    TailwindTagsAdapter
  },

  props: {
    ...baseInputProps
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  data() {
    return {
      inputId: this.id || generateInputId(),
      availableAdapters: {
        bootstrap: BootstrapTagsAdapter,
        bootstrap3: Bootstrap3TagsAdapter,
        vuetify: VuetifyTagsAdapter,
        vuetify3: Vuetify3TagsAdapter,
        tailwind: TailwindTagsAdapter
      }
    };
  },

  computed: {
    adapterComponent() {
      const adapters = this.availableAdapters;

      return adapters[this.adapter as keyof typeof adapters] || null;
    },

    tagsString() {
      if (typeof this.modelValue === 'string') {
        return this.modelValue;
      }

      return Array.isArray(this.modelValue) ? this.modelValue.join(', ') : '';
    },

    tagsArray() {
      if (typeof this.modelValue === 'string') {
        return this.modelValue
          .split(',')
          .map((tag: string) => tag.trim())
          .filter((tag: string) => tag.length > 0);
      }

      return Array.isArray(this.modelValue) ? this.modelValue : [];
    }
  },

  methods: {
    handleInput(event: Event) {
      const value = (event.target as HTMLInputElement).value;
      const tags = value
        .split(',')
        .map((tag: string) => tag.trim())
        .filter((tag: string) => tag.length > 0);

      this.$emit('update:modelValue', tags);
      this.$emit('input', tags);
      this.$emit('change', tags);
    }
  }
});
</script>

<style scoped>
.tags-input-wrapper {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

/* Minimal styles - plain browser input with light enhancements */
.tags-input {
  width: 100%;
  padding: 0.375rem 0.5rem;
  font-size: inherit;
  line-height: 1.5;
  border: 1px solid #ccc;
  border-radius: 4px;
  background-color: #fff;
  transition: border-color 0.15s ease-in-out;
}

.tags-input:focus {
  outline: none;
  border-color: #0066cc;
}

.tags-input:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
}

.tags-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin-top: 0.5rem;
}

/* Minimal badges */
.tag-badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  font-size: 0.875rem;
  background-color: #e9ecef;
  color: #495057;
  border-radius: 4px;
  border: 1px solid #dee2e6;
}
</style>

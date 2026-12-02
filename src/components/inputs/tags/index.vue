<template>
  <!-- Adapter rendering (richer UX: pill-style tags, keyboard nav). The adapters get a real
       array (`tagsArray`): an empty field value is `null`/`undefined`, which crashed BFormTags. -->
  <component
    :is="adapterComponent"
    v-if="adapterComponent"
    :id="inputId"
    :aria-describedby="ariaDescribedby"
    :model-value="tagsArray"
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

  <div v-else class="tags-input-wrapper">
    <input
      :value="tagsString"
      :aria-describedby="ariaDescribedby"
      type="text"
      class="tags-input"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      @input="handleInput"
    />
    <div v-if="tagsArray.length > 0" class="tags-preview">
      <span v-for="(tag, index) in tagsArray" :key="index" class="tag-badge">
        {{ tag }}
      </span>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { resolveAdapterComponent } from '../../../adapters/components';

export default defineComponent({
  name: 'TagsInput',

  props: {
    ...baseInputProps
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  data() {
    return {
      inputId: this.id || generateInputId()
    };
  },

  computed: {
    adapterComponent() {
      return resolveAdapterComponent('tags', this.adapter, null);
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

.tags-input {
  width: 100%;
  padding: 0.375rem 0.5rem;
  font-size: inherit;
  line-height: 1.5;
  border: 1px solid var(--efi-color-border, var(--efi-host-color-border, #ccc));
  border-radius: var(--efi-radius, 4px);
  background-color: var(--efi-color-surface, var(--efi-host-color-surface, #fff));
  transition: border-color 0.15s ease-in-out;
}

.tags-input:focus {
  outline: none;
  border-color: var(--efi-color-primary, var(--efi-host-color-primary, #0066cc));
}

.tags-input:disabled {
  background-color: var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, #f5f5f5));
  cursor: not-allowed;
}

.tags-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin-top: 0.5rem;
}

.tag-badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  font-size: var(--efi-font-size-sm, 0.875rem);
  background-color: var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, #e9ecef));
  color: var(--efi-color-text, var(--efi-host-color-text, #495057));
  border-radius: var(--efi-radius, 4px);
  border: 1px solid var(--efi-color-border, var(--efi-host-color-border, #dee2e6));
}
</style>

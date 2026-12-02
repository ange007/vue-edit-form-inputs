<template>
  <div>
    <label v-if="label" :for="id" class="block text-sm font-medium text-[color:var(--efi-color-text,#333)] mb-1">{{
      label
    }}</label>
    <div
      class="flex flex-wrap items-center gap-1.5 rounded-md border px-2 py-1.5 shadow-sm focus-within:ring-2 focus-within:ring-blue-500"
      :class="
        errorMessage
          ? 'border-[color:var(--efi-color-danger,#dc3545)]'
          : 'border-[color:var(--efi-color-border,#ced4da)]'
      "
    >
      <span
        v-for="(tag, index) in tagsArray"
        :key="index"
        class="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-sm text-blue-800"
      >
        {{ tag }}
        <button type="button" class="text-blue-600 hover:text-blue-900" :disabled="disabled" @click="removeTag(index)">
          &times;
        </button>
      </span>
      <input
        :id="id"
        v-model="draft"
        type="text"
        :placeholder="tagsArray.length === 0 ? placeholder : ''"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :name="name"
        :aria-invalid="errorMessage ? 'true' : undefined"
        :aria-describedby="ariaDescribedby"
        class="min-w-[6rem] flex-1 border-none bg-transparent text-sm text-[color:var(--efi-color-text,#333)] focus:outline-none focus:ring-0"
        @keydown.enter.prevent="commitDraft"
        @keydown="handleCommitKey"
        @blur="commitDraft"
      />
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'TailwindTagsInput',

  props: {
    ...baseAdapterProps,
    modelValue: {
      type: Array,
      default: () => []
    }
  },

  emits: baseAdapterEmits,

  data() {
    return { draft: '' };
  },

  computed: {
    tagsArray(): string[] {
      return Array.isArray(this.modelValue) ? (this.modelValue as string[]) : [];
    }
  },

  methods: {
    emitTags(tags: string[]): void {
      this.$emit('update:modelValue', tags);
      this.$emit('input', tags);
      this.$emit('change', tags);
    },

    commitDraft(): void {
      const value = this.draft.trim();

      if (!value) {
        return;
      }

      if (!this.tagsArray.includes(value)) {
        this.emitTags([...this.tagsArray, value]);
      }

      this.draft = '';
    },

    handleCommitKey(event: KeyboardEvent): void {
      if (event.key === ',') {
        event.preventDefault();
        this.commitDraft();
      }
    },

    removeTag(index: number): void {
      const next = [...this.tagsArray];

      next.splice(index, 1);
      this.emitTags(next);
    }
  }
});
</script>

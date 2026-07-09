<!-- Tailwind adapter for Tags Input. Plain HTML + Tailwind utility classes — no framework
     package dependency (works with any Tailwind setup, nothing to install). Removable
     chip-style tags with a text input for adding new ones (Enter or comma to commit). -->
<template>
  <div>
    <label v-if="label" :for="id" class="block text-sm font-medium text-gray-700 mb-1">{{ label }}</label>
    <div
      class="flex flex-wrap items-center gap-1.5 rounded-md border px-2 py-1.5 shadow-sm focus-within:ring-2 focus-within:ring-blue-500"
      :class="errorMessage ? 'border-red-500' : 'border-gray-300'"
    >
      <span
        v-for="(tag, index) in tagsArray"
        :key="index"
        class="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-sm text-blue-800"
      >
        {{ tag }}
        <button
          type="button"
          class="text-blue-600 hover:text-blue-900"
          :disabled="disabled"
          @click="removeTag(index)"
        >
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
        class="min-w-[6rem] flex-1 border-none text-sm focus:outline-none focus:ring-0"
        @keydown.enter.prevent="commitDraft"
        @keydown="handleCommitKey"
        @blur="commitDraft"
      />
    </div>
    <p v-if="errorMessage" class="mt-1 text-sm text-red-600">{{ errorMessage }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed } from 'vue';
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

  setup(props, { emit }) {
    const draft = ref('');

    const tagsArray = computed<string[]>(() => {
      return Array.isArray(props.modelValue) ? (props.modelValue as string[]) : [];
    });

    const emitTags = (tags: string[]): void => {
      emit('update:modelValue', tags);
      emit('input', tags);
      emit('change', tags);
    };

    const commitDraft = (): void => {
      const value = draft.value.trim();

      if (!value) {
        return;
      }

      if (!tagsArray.value.includes(value)) {
        emitTags([...tagsArray.value, value]);
      }

      draft.value = '';
    };

    const handleCommitKey = (event: KeyboardEvent): void => {
      if (event.key === ',') {
        event.preventDefault();
        commitDraft();
      }
    };

    const removeTag = (index: number): void => {
      const next = [...tagsArray.value];

      next.splice(index, 1);
      emitTags(next);
    };

    return {
      draft,
      tagsArray,
      commitDraft,
      handleCommitKey,
      removeTag
    };
  }
});
</script>

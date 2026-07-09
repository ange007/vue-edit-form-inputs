<!-- Bootstrap-Vue adapter for Textarea Input -->
<!-- Uses b-form-textarea component -->
<!-- MultiLang logic is handled in parent component (index.vue) -->
<template>
  <div>
    <b-form-textarea
      :id="id"
      ref="textareaRef"
      :value="modelValue"
      :rows="currentRows"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :maxlength="maxLength"
      :state="errorMessage ? false : null"
      @input="handleInput"
      @change="handleChange"
    />

    <div v-if="showCounter && maxLength" class="text-muted small mt-1">
      {{ characterCount }} / {{ maxLength }}
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, ref, watch, nextTick, type PropType } from 'vue';

export default defineComponent({
  name: 'BootstrapTextareaInput',

  props: {
    id: {
      type: String,
      default: ''
    },
    modelValue: {
      type: String,
      default: ''
    },
    rows: {
      type: Number,
      default: 3
    },
    maxRows: {
      type: Number,
      default: undefined
    },
    noResize: {
      type: Boolean,
      default: false
    },
    autoGrow: {
      type: Boolean,
      default: false
    },
    maxLength: {
      type: Number,
      default: undefined
    },
    showCounter: {
      type: Boolean,
      default: false
    },
    placeholder: {
      type: String,
      default: ''
    },
    disabled: {
      type: Boolean,
      default: false
    },
    readonly: {
      type: Boolean,
      default: false
    },
    required: {
      type: Boolean,
      default: false
    },
    errorMessage: {
      type: String,
      default: ''
    }
  },

  emits: ['update:modelValue', 'change', 'input'],

  setup(props, { emit }) {
    const textareaRef = ref<HTMLTextAreaElement | null>(null);
    const currentRows = ref(props.rows);

    const textareaStyle = computed(() => {
      const styles: string[] = [];

      if (props.noResize) {
styles.push('resize: none');
}

      if (props.autoGrow) {
styles.push('overflow: hidden');
}

      return styles.join('; ');
    });

    const characterCount = computed(() => {
      return String(props.modelValue).length;
    });

    const adjustHeight = () => {
      if (!props.autoGrow || !textareaRef.value) {
return;
}

      const textarea = textareaRef.value;

      textarea.style.height = 'auto';
      const scrollHeight = textarea.scrollHeight;

      if (props.maxRows) {
        const lineHeight = parseInt(getComputedStyle(textarea).lineHeight, 10);
        const maxHeight = props.maxRows * lineHeight;

        textarea.style.height = Math.min(scrollHeight, maxHeight) + 'px';
      } else {
        textarea.style.height = scrollHeight + 'px';
      }
    };

    const handleInput = (value: string) => {
      emit('update:modelValue', value);
      emit('input', value);

      if (props.autoGrow) {
        nextTick(() => adjustHeight());
      }
    };

    const handleChange = (value: string) => {
      emit('change', value);
    };

    // Watch for value changes to adjust height
    watch(() => props.modelValue, () => {
      if (props.autoGrow) {
        nextTick(() => adjustHeight());
      }
    });

    // Adjust height on mount
    watch(textareaRef, el => {
      if (el && props.autoGrow) {
        nextTick(() => adjustHeight());
      }
    });

    return {
      textareaRef,
      currentRows,
      textareaStyle,
      characterCount,
      handleInput,
      handleChange
    };
  }
});
</script>

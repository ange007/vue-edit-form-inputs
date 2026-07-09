<!-- Vuetify 2 adapter for Tags Input. Resolved via global string-tag (host registers
     Vuetify's components globally), so this file has no typed import/bundle dependency
     on the `vuetify` package — safe even when the optional peer isn't installed.
     Vuetify 2 has no dedicated "tags" component — v-combobox with `multiple` + `chips` is
     the standard v2 pattern for a free-form tags input. Vue2 v-model convention: :value +
     @input (NOT :model-value/@update:model-value, which is Vuetify 3's Vue3-only convention
     — see adapters/vuetify3.vue). -->
<template>
  <v-combobox
    :id="id"
    :value="modelValue"
    :label="label"
    :placeholder="placeholder || i18n.t('tags.addTags')"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :error-messages="errorMessage ? [errorMessage] : []"
    :items="items"
    :chips="chips"
    :deletable-chips="deletableChips"
    :multiple="multiple"
    :small-chips="smallChips"
    @input="handleInput"
    @change="handleChange"
  >
    <!-- Custom chip slot -->
    <template v-if="chips" #selection="{ item, index }">
      <v-chip
        :key="index"
        :small="smallChips"
        :close="deletableChips"
        :disabled="disabled"
        @click:close="removeTag(index)"
      >
        {{ item }}
      </v-chip>
    </template>
  </v-combobox>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';
import { useUiI18n } from '../../../../composables/useUiI18n';

export default defineComponent({
  name: 'VuetifyTagsInput',

  props: {
    ...baseAdapterProps,
    modelValue: {
      type: Array,
      default: () => []
    },
    items: {
      type: Array,
      default: () => []
    },
    chips: {
      type: Boolean,
      default: true
    },
    deletableChips: {
      type: Boolean,
      default: true
    },
    multiple: {
      type: Boolean,
      default: true
    },
    smallChips: {
      type: Boolean,
      default: false
    }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const i18n = useUiI18n();

    const handleInput = (value: string[]): void => {
      // Filter out null/undefined values
      const cleanValue = Array.isArray(value)
        ? value.filter(v => v !== null && v !== undefined)
        : [];

      emit('update:modelValue', cleanValue);
      emit('input', cleanValue);
    };

    const handleChange = (value: string[]): void => {
      const cleanValue = Array.isArray(value)
        ? value.filter(v => v !== null && v !== undefined)
        : [];

      emit('change', cleanValue);
    };

    const removeTag = (index: number): void => {
      const currentValue = Array.isArray(props.modelValue) ? [...props.modelValue] : [];

      currentValue.splice(index, 1);

      emit('update:modelValue', currentValue);
      emit('input', currentValue);
      emit('change', currentValue);
    };

    return {
      handleInput,
      handleChange,
      removeTag,
      i18n
    };
  }
});
</script>

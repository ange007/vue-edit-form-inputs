<!-- Vuetify 2 adapter for Date Input. Resolved via global string-tag (host registers
     Vuetify's components globally), so this file has no typed import/bundle dependency
     on the `vuetify` package — safe even when the optional peer isn't installed.
     Vue2 v-model convention: :value + @input (NOT :model-value/@update:model-value,
     which is Vuetify 3's Vue3-only convention — see adapters/vuetify3.vue). -->
<template>
  <v-menu
    v-model="menu"
    :close-on-content-click="false"
    :nudge-right="40"
    transition="scale-transition"
    offset-y
    min-width="auto"
  >
    <template #activator="{ on, attrs }">
      <v-text-field
        :id="id"
        :value="formattedDate"
        :label="label"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :name="name"
        :error-messages="errorMessage ? [errorMessage] : []"
        prepend-icon="mdi-calendar"
        v-bind="attrs"
        v-on="on"
        @blur="handleBlur"
      />
    </template>
    <v-date-picker
      :value="modelValue"
      :min="min"
      :max="max"
      :disabled="disabled"
      @input="handleDateChange"
    />
  </v-menu>
</template>

<script lang="ts">
import { defineComponent, ref, computed } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'VuetifyDateInput',

  props: {
    ...baseAdapterProps,
    modelValue: {
      type: String,
      default: ''
    },
    min: { type: String, default: undefined },
    max: { type: String, default: undefined }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const menu = ref(false);

    const formattedDate = computed(() => {
      if (!props.modelValue) {
return '';
}

      // Format YYYY-MM-DD to locale date
      try {
        const date = new Date(props.modelValue);

        return date.toLocaleDateString();
      } catch {
        return props.modelValue;
      }
    });

    const handleDateChange = (value: string): void => {
      menu.value = false;
      emit('update:modelValue', value);
      emit('input', value);
      emit('change', value);
    };

    const handleBlur = (event: Event): void => {
      emit('blur', event);
    };

    return {
      menu,
      formattedDate,
      handleDateChange,
      handleBlur
    };
  }
});
</script>

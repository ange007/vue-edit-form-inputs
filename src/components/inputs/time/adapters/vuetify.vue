<!-- Vuetify 2 adapter for Time Input. Resolved via global string-tags (host registers
     Vuetify's components globally), so this file has no typed import/bundle dependency
     on the `vuetify` package — safe even when the optional peer isn't installed.
     Vue2 v-model convention: :value + @input (NOT :model-value/@update:model-value,
     which is Vuetify 3's Vue3-only convention — see adapters/vuetify3.vue). v-time-picker's
     v2 API takes :value + @input, same as v-text-field. -->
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
        :value="modelValue"
        :label="label"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :name="name"
        :error-messages="errorMessage ? [errorMessage] : []"
        prepend-icon="mdi-clock-outline"
        v-bind="attrs"
        v-on="on"
        @blur="handleBlur"
      />
    </template>
    <v-time-picker
      v-if="menu"
      :value="modelValue"
      :format="format"
      :use-seconds="useSeconds"
      :disabled="disabled"
      full-width
      @input="handleTimeChange"
    />
  </v-menu>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'VuetifyTimeInput',

  props: {
    ...baseAdapterProps,
    modelValue: {
      type: String,
      default: ''
    },
    format: {
      type: String,
      default: '24hr',
      validator: (value: string) => ['24hr', 'ampm'].includes(value)
    },
    useSeconds: { type: Boolean, default: false }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const menu = ref(false);

    const handleTimeChange = (value: string): void => {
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
      handleTimeChange,
      handleBlur
    };
  }
});
</script>

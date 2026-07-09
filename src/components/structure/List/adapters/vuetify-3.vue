<template>
  <v-btn
    :type="type"
    :color="vuetifyColor"
    :size="size"
    :disabled="disabled"
    :variant="vuetifyVariant"
    @click="$emit('click', $event)"
  >
    <slot></slot>
  </v-btn>
</template>

<script>
import { VBtn } from 'vuetify/components';

export default {
  name: 'Vuetify3ListButton',
  components: {
    VBtn
  },
  props: {
    type: {
      type: String,
      default: 'button'
    },
    variant: {
      type: String,
      default: 'default'
    },
    size: String,
    disabled: Boolean
  },
  emits: ['click'],
  computed: {
    vuetifyColor() {
      const map = {
        'primary': 'primary',
        'outline-primary': 'primary',
        'secondary': 'secondary',
        'outline-secondary': 'secondary',
        'danger': 'error',
        'outline-danger': 'error',
        'info': 'info',
        'outline-info': 'info'
      };

      return map[this.variant] || undefined;
    },
    vuetifyVariant() {
      return this.variant.includes('outline') ? 'outlined' : 'flat';
    }
  }
};
</script>

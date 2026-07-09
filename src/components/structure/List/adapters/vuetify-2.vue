<template>
  <v-btn
    :type="type"
    :color="vuetifyColor"
    :size="size"
    :disabled="disabled"
    :variant="variant === 'outline' ? 'outlined' : undefined"
    @click="$emit('click', $event)"
  >
    <slot></slot>
  </v-btn>
</template>

<script>
export default {
  name: 'Vuetify2ListButton',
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

      return map[this.variant] || 'default';
    }
  }
};
</script>

<template>
  <b-button
    :type="type"
    :variant="variant"
    :size="size"
    :disabled="disabled"
    @click="$emit('click', $event)"
  >
    <slot></slot>
  </b-button>
</template>

<script>
export default {
  name: 'BootstrapVue2ListButton',
  props: {
    type: {
      type: String,
      default: 'button'
    },
    variant: {
      type: String,
      default: 'outline-secondary'
    },
    size: String,
    disabled: Boolean
  },
  emits: ['click']
};
</script>

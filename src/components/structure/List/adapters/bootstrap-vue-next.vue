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
import { BButton } from 'bootstrap-vue-next';

export default {
  name: 'BootstrapVueNextListButton',
  components: {
    BButton
  },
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

<template>
  <button
    :type="type"
    :class="tailwindClasses"
    :disabled="disabled"
    @click="$emit('click', $event)"
  >
    <slot></slot>
  </button>
</template>

<script>
export default {
  name: 'TailwindListButton',
  props: {
    type: {
      type: String,
      default: 'button'
    },
    variant: {
      type: String,
      default: 'default'
    },
    size: {
      type: String,
      default: 'md'
    },
    disabled: Boolean
  },
  emits: ['click'],
  computed: {
    tailwindClasses() {
      const base = 'inline-flex items-center justify-center gap-1.5 font-medium rounded transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2';

      // Size classes
      const sizeMap = {
        sm: 'px-2 py-1 text-xs',
        md: 'px-3 py-1.5 text-sm',
        lg: 'px-4 py-2 text-base'
      };
      const sizeClass = sizeMap[this.size] || sizeMap.md;

      // Variant classes
      const variantMap = {
        'primary': 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
        'outline-primary': 'border border-blue-600 text-blue-600 hover:bg-blue-50 focus:ring-blue-500',
        'secondary': 'bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-gray-500',
        'outline-secondary': 'border border-gray-400 text-gray-700 hover:bg-gray-100 focus:ring-gray-500',
        'danger': 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
        'outline-danger': 'border border-red-600 text-red-600 hover:bg-red-50 focus:ring-red-500',
        'info': 'bg-cyan-600 text-white hover:bg-cyan-700 focus:ring-cyan-500',
        'outline-info': 'border border-cyan-600 text-cyan-600 hover:bg-cyan-50 focus:ring-cyan-500'
      };
      const variantClass = variantMap[this.variant] || 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 focus:ring-gray-500';

      const disabledClass = this.disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer';

      return `${base} ${sizeClass} ${variantClass} ${disabledClass}`;
    }
  }
};
</script>

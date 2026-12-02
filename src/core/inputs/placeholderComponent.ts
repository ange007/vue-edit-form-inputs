import type { VueComponent } from './types';

export function createPlaceholderComponent(type: string): VueComponent {
  return {
    name: `${type}Input`,
    props: {
      input: { type: Object, required: true },
      value: { default: null },
      modelValue: { default: null },
      options: { type: Object, default: () => ({}) }
    },
    emits: ['input', 'change', 'update:modelValue', 'update:value'],
    data() {
      return { internalValue: this.modelValue ?? this.value ?? '' };
    },
    watch: {
      modelValue(val) {
        if (val !== this.internalValue) {
          this.internalValue = val;
        }
      },
      value(val) {
        if (val !== this.internalValue) {
          this.internalValue = val;
        }
      }
    },
    methods: {
      normalize(e) {
        if (e && typeof e === 'object' && e.target && 'value' in e.target) {
          return e.target.value;
        }

        if (e && typeof e === 'object' && 'detail' in e && e.detail !== undefined) {
          return e.detail;
        }

        return e;
      },
      onInput(e) {
        const v = this.normalize(e);

        this.internalValue = v;
        this.$emit('update:modelValue', v);
        this.$emit('update:value', v);
        this.$emit('input', v);
      },
      onChange(e) {
        const v = this.normalize(e);

        this.internalValue = v;
        this.$emit('update:modelValue', v);
        this.$emit('update:value', v);
        this.$emit('change', v);
      }
    },
    template: `
      <div class="input-placeholder">
        <label v-if="input.getLabel()">{{ input.getLabel() }}</label>
        <input :value="internalValue" @input="onInput" @change="onChange" class="form-control" />
        <div class="placeholder-content mt-1">
          [${type.toUpperCase()} INPUT PLACEHOLDER]
        </div>
        <small v-if="input.getPlaceholder()" class="text-muted">{{ input.getPlaceholder() }}</small>
      </div>
    `
  };
}

import { defineComponent, h } from 'vue';
import type { UIAdapter, FormGroupProps, InputProps } from './UIAdapter';

const TextInput = defineComponent({
  name: 'NativeTextInput',
  props: ['modelValue', 'type', 'placeholder', 'disabled', 'name'],
  emits: ['update:modelValue', 'input', 'change'],
  methods: {
    onInput(e: Event) {
      const val = (e.target as HTMLInputElement).value;

      this.$emit('update:modelValue', val);
      this.$emit('input', val);
      this.$emit('change', val);
    }
  },
  render() {
    const props = this.$props;

    return h('input', {
      ...this.$attrs,
      type: props.type || 'text',
      value: props.modelValue as any,
      placeholder: props.placeholder,
      disabled: props.disabled,
      name: props.name,
      class: ['form-control', this.$attrs.class],
      onInput: this.onInput,
      onChange: this.onInput
    });
  }
});

const TextareaInput = defineComponent({
  name: 'NativeTextareaInput',
  props: ['modelValue', 'placeholder', 'disabled', 'name'],
  emits: ['update:modelValue', 'input', 'change'],
  methods: {
    onInput(e: Event) {
      const val = (e.target as HTMLTextAreaElement).value;

      this.$emit('update:modelValue', val);
      this.$emit('input', val);
      this.$emit('change', val);
    }
  },
  render() {
    const props = this.$props;

    return h('textarea', {
      ...this.$attrs,
      value: props.modelValue as any,
      placeholder: props.placeholder,
      disabled: props.disabled,
      name: props.name,
      class: ['form-control', this.$attrs.class],
      onInput: this.onInput,
      onChange: this.onInput
    });
  }
});

const SelectInput = defineComponent({
  name: 'NativeSelectInput',
  props: ['modelValue', 'options', 'disabled', 'multiple', 'name'],
  emits: ['update:modelValue', 'input', 'change'],
  methods: {
    onInput(e: Event) {
      const props = this.$props as InputProps;
      const target = e.target as HTMLSelectElement;
      const val = props.multiple ? Array.from(target.selectedOptions).map(o => (o as any).value) : target.value;

      this.$emit('update:modelValue', val);
      this.$emit('input', val);
      this.$emit('change', val);
    }
  },
  render() {
    const props = this.$props as InputProps;

    return h(
      'select',
      {
        ...this.$attrs,
        value: props.modelValue as any,
        disabled: props.disabled,
        multiple: props.multiple,
        name: props.name,
        class: ['form-control', this.$attrs.class],
        onInput: this.onInput,
        onChange: this.onInput
      },
      props.options?.map((opt: any) => h('option', { value: opt?.value ?? opt }, opt?.label ?? opt))
    );
  }
});

const CheckboxInput = defineComponent({
  name: 'NativeCheckboxInput',
  props: ['modelValue', 'disabled', 'name', 'label'],
  emits: ['update:modelValue', 'input', 'change'],
  methods: {
    onInput(e: Event) {
      const val = (e.target as HTMLInputElement).checked;

      this.$emit('update:modelValue', val);
      this.$emit('input', val);
      this.$emit('change', val);
    }
  },
  render() {
    const props = this.$props;

    return h('label', { style: { display: 'inline-flex', gap: '0.25rem', cursor: 'pointer' } }, [
      h('input', {
        ...this.$attrs,
        type: 'checkbox',
        checked: !!props.modelValue,
        disabled: props.disabled,
        name: props.name,
        onInput: this.onInput,
        onChange: this.onInput
      }),
      this.$slots.default?.() ?? props.label
    ]);
  }
});

const ButtonInput = defineComponent({
  name: 'NativeButton',
  props: ['type', 'disabled'],
  render() {
    const props = this.$props;

    return h(
      'button',
      {
        ...this.$attrs,
        type: props.type || 'button',
        disabled: props.disabled,
        class: ['btn', this.$attrs.class]
      },
      this.$slots.default?.()
    );
  }
});

export const NativeAdapter: UIAdapter = {
  name: 'native',
  vueVersion: 3,
  components: {
    formGroup: defineComponent({
      name: 'NativeFormGroup',
      props: ['label', 'description', 'for'],
      render() {
        const props = this.$props as FormGroupProps;

        return h('div', { class: 'form-group' }, [
          props.label ? h('label', { for: props.for }, props.label as any) : null,
          this.$slots.default?.(),
          props.description ? h('small', { class: 'form-text text-muted' }, props.description as any) : null
        ]);
      }
    }),
    text: TextInput,
    email: TextInput,
    number: TextInput,
    textarea: TextareaInput,
    select: SelectInput,
    checkbox: CheckboxInput,
    button: ButtonInput
  },
  wrapFormGroup(slot, props) {
    return h('div', { class: 'form-group' }, [
      props.label ? h('label', { for: props.for }, props.label as any) : null,
      slot(),
      props.description ? h('small', { class: 'form-text text-muted' }, props.description as any) : null
    ]);
  }
};

export default NativeAdapter;

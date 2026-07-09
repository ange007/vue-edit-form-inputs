import { defineComponent, h } from 'vue-demi';
import type { UIAdapter, FormGroupProps, InputProps } from './UIAdapter';

// Simple native components
const TextInput = defineComponent({
  name: 'NativeTextInput',
  props: ['modelValue', 'type', 'placeholder', 'disabled', 'name'],
  emits: ['update:modelValue', 'input', 'change'],
  setup(props, { emit, attrs }) {
    const onInput = (e: Event) => {
      const val = (e.target as HTMLInputElement).value;

      emit('update:modelValue', val);
      emit('input', val);
      emit('change', val);
    };

    return () => h('input', {
      ...attrs,
      type: props.type || 'text',
      value: props.modelValue as any,
      placeholder: props.placeholder,
      disabled: props.disabled,
      name: props.name,
      class: ['form-control', attrs.class],
      onInput,
      onChange: onInput
    });
  }
});

const TextareaInput = defineComponent({
  name: 'NativeTextareaInput',
  props: ['modelValue', 'placeholder', 'disabled', 'name'],
  emits: ['update:modelValue', 'input', 'change'],
  setup(props, { emit, attrs }) {
    const onInput = (e: Event) => {
      const val = (e.target as HTMLTextAreaElement).value;

      emit('update:modelValue', val);
      emit('input', val);
      emit('change', val);
    };

    return () => h('textarea', {
      ...attrs,
      value: props.modelValue as any,
      placeholder: props.placeholder,
      disabled: props.disabled,
      name: props.name,
      class: ['form-control', attrs.class],
      onInput,
      onChange: onInput
    });
  }
});

const SelectInput = defineComponent({
  name: 'NativeSelectInput',
  props: ['modelValue', 'options', 'disabled', 'multiple', 'name'],
  emits: ['update:modelValue', 'input', 'change'],
  setup(props: InputProps, { emit, attrs }) {
    const onInput = (e: Event) => {
      const target = e.target as HTMLSelectElement;
      const val = props.multiple
        ? Array.from(target.selectedOptions).map(o => (o as any).value)
        : target.value;

      emit('update:modelValue', val);
      emit('input', val);
      emit('change', val);
    };

    return () => h('select', {
      ...attrs,
      value: props.modelValue as any,
      disabled: props.disabled,
      multiple: props.multiple,
      name: props.name,
      class: ['form-control', attrs.class],
      onInput,
      onChange: onInput
    }, props.options?.map((opt: any) => h('option', { value: opt?.value ?? opt }, opt?.label ?? opt)));
  }
});

const CheckboxInput = defineComponent({
  name: 'NativeCheckboxInput',
  props: ['modelValue', 'disabled', 'name', 'label'],
  emits: ['update:modelValue', 'input', 'change'],
  setup(props, { emit, slots, attrs }) {
    const onInput = (e: Event) => {
      const val = (e.target as HTMLInputElement).checked;

      emit('update:modelValue', val);
      emit('input', val);
      emit('change', val);
    };

    return () => h('label', { style: { display: 'inline-flex', gap: '0.25rem', cursor: 'pointer' } }, [
      h('input', {
        ...attrs,
        type: 'checkbox',
        checked: !!props.modelValue,
        disabled: props.disabled,
        name: props.name,
        onInput,
        onChange: onInput
      }),
      slots.default?.() ?? props.label
    ]);
  }
});

const ButtonInput = defineComponent({
  name: 'NativeButton',
  props: ['type', 'disabled'],
  setup(props, { slots, attrs }) {
    return () => h('button', {
      ...attrs,
      type: props.type || 'button',
      disabled: props.disabled,
      class: ['btn', attrs.class]
    }, slots.default?.());
  }
});

export const NativeAdapter: UIAdapter = {
  name: 'native',
  vueVersion: 3,
  components: {
    formGroup: defineComponent({
      name: 'NativeFormGroup',
      props: ['label', 'description', 'for'],
      setup(props: FormGroupProps, { slots }) {
        return () => h('div', { class: 'form-group' }, [
          props.label ? h('label', { for: props.for }, props.label as any) : null,
          slots.default?.(),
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

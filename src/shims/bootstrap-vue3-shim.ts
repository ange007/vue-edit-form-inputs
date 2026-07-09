import { defineComponent, h, type App, type Component } from 'vue';

// Simple v-model helper for input-like components
function makeModelComponent(tag: string, defaults: Record<string, unknown> = {}): Component {
  return defineComponent({
    name: tag.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase()),
    props: {
      modelValue: { type: [String, Number, Boolean, Array, Object], default: undefined },
      value: { type: [String, Number, Boolean, Array, Object], default: undefined },
      options: { type: Array, default: undefined },
      type: { type: String, default: undefined },
      label: { type: [String, Object], default: undefined },
      description: { type: String, default: undefined },
      disabled: { type: Boolean, default: false },
      multiple: { type: Boolean, default: false }
    },
    emits: ['update:modelValue', 'input', 'change'],
    setup(props, { attrs, slots, emit }) {
      const model = () => (props.modelValue !== undefined ? props.modelValue : props.value);

      const onInput = (event: Event) => {
        const target = event.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
        let next: unknown = target.value;

        if (target instanceof HTMLInputElement && target.type === 'checkbox') {
next = target.checked;
}

        if (props.multiple && target instanceof HTMLSelectElement) {
next = Array.from(target.selectedOptions).map(o => o.value);
}

        emit('update:modelValue', next);
        emit('input', next);
        emit('change', next);
      };

      if (tag === 'select') {
        return () => h(tag, { ...defaults, ...attrs, value: model(), onInput, onChange: onInput, disabled: props.disabled, multiple: props.multiple },
          props.options?.map((opt: any) => h('option', { value: opt?.value ?? opt?.id ?? opt, disabled: opt?.disabled }, opt?.label ?? opt?.text ?? String(opt)))
          || slots.default?.());
      }

      if (tag === 'input' && props.type === 'checkbox') {
        return () => h(tag, { ...defaults, ...attrs, type: 'checkbox', checked: Boolean(model()), onInput, onChange: onInput, disabled: props.disabled }, slots.default?.());
      }

      return () => h(tag, { ...defaults, ...attrs, value: model(), type: props.type, onInput, onChange: onInput, disabled: props.disabled }, slots.default?.());
    }
  });
}

const BFormGroup = defineComponent({
  name: 'BFormGroupShim',
  props: {
    label: { type: [String, Object], default: undefined },
    description: { type: String, default: undefined },
    labelFor: { type: String, default: undefined }
  },
  setup(props, { slots }) {
    return () => h('div', { class: 'form-group' }, [
      props.label ? h('label', { for: props.labelFor }, typeof props.label === 'string' ? props.label : (props.label as any)?.text ?? '') : null,
      slots.default?.(),
      props.description ? h('small', { class: 'form-text text-muted' }, props.description) : null
    ]);
  }
});

const BFormRadioGroup = defineComponent({
  name: 'BFormRadioGroupShim',
  props: {
    modelValue: { type: [String, Number, Boolean], default: undefined },
    options: { type: Array, default: () => [] as any[] },
    disabled: { type: Boolean, default: false },
    name: { type: String, default: undefined }
  },
  emits: ['update:modelValue', 'input', 'change'],
  setup(props, { emit, attrs }) {
    const onInput = (val: unknown) => {
      emit('update:modelValue', val);
      emit('input', val);
      emit('change', val);
    };

    return () => h('div', { class: 'form-radio-group', ...attrs },
      props.options.map((opt: any, idx: number) => h('label', { style: { display: 'block', cursor: 'pointer' } }, [
        h('input', {
          type: 'radio',
          name: props.name || attrs.name || 'radio-group',
          value: opt?.value ?? opt?.id ?? opt,
          checked: (props.modelValue ?? null) === (opt?.value ?? opt),
          disabled: props.disabled || opt?.disabled,
          onInput: () => onInput(opt?.value ?? opt)
        }),
        ' ', opt?.label ?? opt?.text ?? String(opt)
      ])));
  }
});

const components: Record<string, Component> = {
  BFormGroup,
  BFormInput: makeModelComponent('input'),
  BFormTextarea: makeModelComponent('textarea'),
  BFormSelect: makeModelComponent('select'),
  BFormCheckbox: makeModelComponent('input', { type: 'checkbox' }),
  BFormRadio: makeModelComponent('input', { type: 'radio' }),
  BFormRadioGroup,
  BButton: makeModelComponent('button'),
  BFormFile: makeModelComponent('input', { type: 'file' })
};

export function createBootstrapVue3Shim(): { install: (app: App) => void } {
  return {
    install(app: App) {
      Object.entries(components).forEach(([name, comp]) => app.component(name, comp));
    }
  };
}

export default createBootstrapVue3Shim;

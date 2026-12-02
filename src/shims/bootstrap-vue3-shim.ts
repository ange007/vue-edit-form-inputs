import { defineComponent, h, type App, type Component } from 'vue';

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
    computed: {
      model(): unknown {
        return this.modelValue !== undefined ? this.modelValue : this.value;
      }
    },
    methods: {
      onInput(event: Event) {
        const target = event.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
        let next: unknown = target.value;

        if (target instanceof HTMLInputElement && target.type === 'checkbox') {
          next = target.checked;
        }

        if (this.multiple && target instanceof HTMLSelectElement) {
          next = Array.from(target.selectedOptions).map(o => o.value);
        }

        this.$emit('update:modelValue', next);
        this.$emit('input', next);
        this.$emit('change', next);
      },
      renderSelect() {
        return h(
          tag,
          {
            ...defaults,
            ...this.$attrs,
            value: this.model,
            onInput: this.onInput,
            onChange: this.onInput,
            disabled: this.disabled,
            multiple: this.multiple
          },
          this.options?.map((opt: any) =>
            h(
              'option',
              { value: opt?.value ?? opt?.id ?? opt, disabled: opt?.disabled },
              opt?.label ?? opt?.text ?? String(opt)
            )
          ) || this.$slots.default?.()
        );
      },
      renderCheckbox() {
        return h(
          tag,
          {
            ...defaults,
            ...this.$attrs,
            type: 'checkbox',
            checked: Boolean(this.model),
            onInput: this.onInput,
            onChange: this.onInput,
            disabled: this.disabled
          },
          this.$slots.default?.()
        );
      },
      renderField() {
        return h(
          tag,
          {
            ...defaults,
            ...this.$attrs,
            value: this.model,
            type: this.type,
            onInput: this.onInput,
            onChange: this.onInput,
            disabled: this.disabled
          },
          this.$slots.default?.()
        );
      }
    },
    render() {
      if (tag === 'select') {
        return this.renderSelect();
      }

      if (tag === 'input' && this.type === 'checkbox') {
        return this.renderCheckbox();
      }

      return this.renderField();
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
  render() {
    return h('div', { class: 'form-group' }, [
      this.label
        ? h(
            'label',
            { for: this.labelFor },
            typeof this.label === 'string' ? this.label : ((this.label as any)?.text ?? '')
          )
        : null,
      this.$slots.default?.(),
      this.description ? h('small', { class: 'form-text text-muted' }, this.description) : null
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
  methods: {
    onInput(val: unknown) {
      this.$emit('update:modelValue', val);
      this.$emit('input', val);
      this.$emit('change', val);
    }
  },
  render() {
    return h(
      'div',
      { class: 'form-radio-group', ...this.$attrs },
      this.options.map((opt: any) =>
        h('label', { style: { display: 'block', cursor: 'pointer' } }, [
          h('input', {
            type: 'radio',
            name: this.name || this.$attrs.name || 'radio-group',
            value: opt?.value ?? opt?.id ?? opt,
            checked: (this.modelValue ?? null) === (opt?.value ?? opt),
            disabled: this.disabled || opt?.disabled,
            onInput: () => this.onInput(opt?.value ?? opt)
          }),
          ' ',
          opt?.label ?? opt?.text ?? String(opt)
        ])
      )
    );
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

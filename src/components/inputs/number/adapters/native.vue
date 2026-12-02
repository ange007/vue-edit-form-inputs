<template>
  <input
    :id="id"
    :type="hasAffix ? 'text' : 'number'"
    :inputmode="hasAffix ? 'decimal' : undefined"
    :value="displayedValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :min="min"
    :max="max"
    :step="step"
    :class="[sc('efi-control'), { 'is-invalid': errorMessage }]"
    :aria-invalid="ariaInvalid"
    :aria-required="ariaRequired"
    :aria-describedby="ariaDescribedBy"
    @input="handleInput"
    @change="handleChange"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { useShellClasses } from '../../../../composables/useShellClasses';

export default defineComponent({
  name: 'NativeNumberInput',

  props: {
    id: String,
    modelValue: [Number, String],
    placeholder: String,
    disabled: Boolean,
    readonly: Boolean,
    required: Boolean,
    min: Number,
    max: Number,
    step: {
      type: Number,
      default: 1
    },
    precision: Number,
    errorMessage: String,
    errorId: String,
    // ids of the field's error and help text, built by the form; wins over the errorId-only legacy value
    ariaDescribedby: { type: String, default: undefined },
    locale: {
      type: String,
      default: 'en-US'
    },
    currencyPrefix: {
      type: String,
      default: ''
    },
    currencySuffix: {
      type: String,
      default: ''
    }
  },

  setup() {
    const { sc } = useShellClasses();

    return { sc };
  },

  emits: ['update:modelValue', 'change'],

  computed: {
    ariaInvalid(): 'true' | undefined {
      return this.errorMessage ? 'true' : undefined;
    },

    ariaRequired(): 'true' | undefined {
      return this.required ? 'true' : undefined;
    },

    // Id of the rendered error text: errorId from EditFormInputs, else the legacy `${id}_error`
    // (kept only for standalone backwards compatibility; EditFormInputs renders `${id}-error`).
    ariaDescribedBy(): string | undefined {
      if (this.ariaDescribedby) {
        return this.ariaDescribedby;
      }

      return this.errorMessage && this.id ? this.errorId || `${this.id}_error` : undefined;
    },

    hasAffix(): boolean {
      return !!(this.currencyPrefix || this.currencySuffix);
    },

    // type=number only accepts a dot-decimal string with no grouping; a locale string would render blank
    rawValue(): string {
      const value = this.modelValue;

      if (value === null || value === undefined || value === '' || isNaN(Number(value))) {
        return '';
      }

      return String(Number(value));
    },

    formattedValue() {
      const value = this.modelValue;

      if (value === null || value === undefined || isNaN(Number(value))) {
        return '';
      }

      const numberValue = Number(value);
      const numberFormat = new Intl.NumberFormat(this.locale);

      return numberFormat.format(numberValue);
    },
    displayedValue() {
      if (this.hasAffix) {
        return `${this.currencyPrefix}${this.formattedValue}${this.currencySuffix}`;
      }

      return this.rawValue;
    }
  },

  methods: {
    parse(event: Event): number | null {
      const rawValue = this.unformatNumber((event.target as HTMLInputElement).value);

      return rawValue === '' ? null : Number(rawValue);
    },

    handleInput(event: Event) {
      this.$emit('update:modelValue', this.parse(event));
    },

    handleChange(event: Event) {
      this.$emit('change', this.parse(event));
    },

    // type=number always yields a dot-decimal string; the text mode (affixes) holds a locale string
    unformatNumber(value: string): string {
      if (!value) {
        return '';
      }

      if (!this.hasAffix) {
        return value;
      }

      let text = value;

      if (this.currencyPrefix && text.startsWith(this.currencyPrefix)) {
        text = text.slice(this.currencyPrefix.length);
      }

      if (this.currencySuffix && text.endsWith(this.currencySuffix)) {
        text = text.slice(0, text.length - this.currencySuffix.length);
      }

      const numberFormat = new Intl.NumberFormat(this.locale);
      const decimalSeparator = numberFormat.format(1.1).charAt(1);
      const groupingSeparator = numberFormat.format(1000).charAt(1);

      text = text.split(groupingSeparator).join('').replace(/\s/g, '');

      return decimalSeparator === '.' ? text : text.replace(decimalSeparator, '.');
    }
  }
});
</script>

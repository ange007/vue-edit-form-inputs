<template>
  <component
    :is="adapterComponent"
    v-if="adapterComponent"
    :id="inputId"
    :aria-describedby="ariaDescribedby"
    :model-value="currentValue"
    :options="items"
    :disabled="disabled"
    :required="required"
    :name="name"
    :error-message="errorMessage"
    :error-id="errorId"
    :readonly="adapter === 'vuetify3' ? readonly : undefined"
    :aria-readonly="readonly ? 'true' : undefined"
    @click.capture="onReadonlyClick"
    @update:modelValue="updateValue"
  />

  <div
    v-else
    class="checkbox-group-wrapper"
    :aria-readonly="readonly ? 'true' : undefined"
    @click.capture="onReadonlyClick"
  >
    <div v-if="checkAll" :class="sc('efi-check efi-mb-2')">
      <input
        type="checkbox"
        :class="sc('efi-check__input')"
        :checked="selectAll"
        :disabled="disabled"
        :indeterminate="indeterminate"
        @change="toggleSelectAll"
      />
      <label :class="sc('efi-check__label efi-bold')">
        {{ selectAllLabel }}
      </label>
    </div>

    <div
      :id="inputId"
      :aria-describedby="ariaDescribedby"
      role="group"
      class="checkbox-group"
      :class="{ 'checkbox-group-inline': inline }"
    >
      <div v-for="(option, index) in items" :key="index" :class="sc('efi-check', { 'efi-check--inline': inline })">
        <input
          :id="`${inputId}-opt-${index}`"
          type="checkbox"
          :class="sc('efi-check__input')"
          :value="option.value"
          :disabled="disabled"
          :required="required"
          :checked="isOptionSelected(option.value)"
          @change="onUpdateCheckboxValue"
        />
        <!-- PHP CheckBoxGroupInput can send {html: '…badge…', value} for colored badges -->
        <label
          v-if="option.html"
          :for="`${inputId}-opt-${index}`"
          :class="sc('efi-check__label')"
          v-html="option.html"
        ></label>
        <label v-else :for="`${inputId}-opt-${index}`" :class="sc('efi-check__label')">{{ optionText(option) }}</label>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { useShellClasses } from '../../../composables/useShellClasses';
import { defineComponent, type PropType } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { resolveAdapterComponent } from '../../../adapters/components';
import { optionText } from '../../../utils/options';
import { useUiI18n } from '../../../composables/useUiI18n';

// PHP CheckBoxGroupInput may send { html, value } (colored badges) or { text/label, value }.
type CheckboxOption = { value: string; text?: string; label?: string; html?: string };

export default defineComponent({
  name: 'CheckboxGroupInput',
  setup() {
    const { sc } = useShellClasses();

    return { sc, optionText, i18n: useUiI18n() };
  },

  props: {
    // id of the field's rendered error text; an adapter that wires aria-describedby takes it
    errorId: { type: String, default: '' },
    ...baseInputProps,
    items: { type: Array as PropType<CheckboxOption[]>, default: () => [] },
    inline: { type: Boolean, default: false },
    checkAll: { type: Boolean, default: false },
    locale: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  data() {
    return {
      inputId: this.id || generateInputId(),
      selectAll: false,
      indeterminate: false,
      currentValue: []
    };
  },

  computed: {
    adapterComponent() {
      return resolveAdapterComponent('checkbox-group', this.adapter, null);
    },

    selectAllLabel() {
      return this.i18n.t(this.selectAll ? 'checkboxGroup.unselectAll' : 'checkboxGroup.selectAll', [], this.locale);
    }
  },

  watch: {
    modelValue: {
      immediate: true,
      handler(newVal) {
        const value = typeof newVal === 'string' ? [] : newVal || [];

        this.currentValue = value;
        this.updateSelectAllState(value);
      }
    }
  },

  methods: {
    // A readonly field keeps its value and stays focusable and announced (`aria-readonly`): the click that
    // would toggle a native control is cancelled in the capture phase, and the handlers below ignore edits
    // from controls that cannot be cancelled (a select, a third-party component).
    onReadonlyClick(event: Event) {
      if (this.readonly) {
        event.preventDefault();
      }
    },

    isOptionSelected(optionValue) {
      if (Array.isArray(this.currentValue)) {
        return this.currentValue.includes(optionValue);
      }

      return false;
    },

    onUpdateCheckboxValue(event) {
      if (this.readonly) {
        return;
      }

      const target = event.target;

      if (target.checked) {
        if (!this.currentValue.includes(target.value)) {
          this.currentValue.push(target.value);
        }
      } else {
        const index = this.currentValue.indexOf(target.value);

        if (index > -1) {
          this.currentValue.splice(index, 1);
        }
      }

      this.updateSelectAllState(this.currentValue);
      this.$emit('update:modelValue', this.currentValue);
    },

    updateValue(newVal) {
      if (this.readonly) {
        return;
      }

      this.currentValue = newVal;
      this.updateSelectAllState(newVal);
      this.$emit('update:modelValue', newVal);
    },

    toggleSelectAll(event) {
      if (this.readonly) {
        return;
      }

      const target = event.target;

      if (target.checked) {
        const allValues = this.items.map(opt => opt.value);

        this.currentValue = allValues;
        this.$emit('update:modelValue', allValues);
      } else {
        this.currentValue = [];
        this.$emit('update:modelValue', []);
      }
    },

    updateSelectAllState(values) {
      if (!values || values.length === 0) {
        this.selectAll = false;
        this.indeterminate = false;
      } else if (values.length === this.items.length) {
        this.selectAll = true;
        this.indeterminate = false;
      } else {
        this.selectAll = false;
        this.indeterminate = true;
      }
    }
  }
});
</script>

<style scoped>
.checkbox-group-wrapper {
  width: 100%;
}
</style>

<template>
  <div v-if="multiLang">
    <language-selector
      v-if="languageSelectorPosition === 'top' && currentLang"
      :model-value="currentLang"
      :options="languageOptions"
      :class="sc('efi-mb-2')"
      @update:model-value="currentLang = $event"
    />

    <div
      v-if="languageSelectorPosition === 'append' || languageSelectorPosition === 'prepend'"
      :class="sc('efi-input-group', 'efi-input-group--joined')"
    >
      <language-selector
        v-if="languageSelectorPosition === 'prepend' && currentLang"
        :model-value="currentLang"
        :options="languageOptions"
        @update:model-value="currentLang = $event"
      />

      <input
        :id="id"
        :type="type"
        :value="translatedValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :minlength="minLength"
        :maxlength="maxLength"
        :pattern="pattern"
        :autocomplete="autocomplete"
        :class="[sc('efi-control'), { 'is-invalid': errorMessage }]"
        :aria-invalid="ariaInvalid"
        :aria-required="ariaRequired"
        :aria-describedby="ariaDescribedBy"
        @input="onMultiLangInput"
        @change="onChange"
      />

      <language-selector
        v-if="languageSelectorPosition === 'append' && currentLang"
        :model-value="currentLang"
        :options="languageOptions"
        @update:model-value="currentLang = $event"
      />
    </div>

    <input
      v-else
      :id="id"
      :type="type"
      :value="translatedValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :minlength="minLength"
      :maxlength="maxLength"
      :pattern="pattern"
      :autocomplete="autocomplete"
      :class="[sc('efi-control'), { 'is-invalid': errorMessage }]"
      :aria-invalid="ariaInvalid"
      :aria-required="ariaRequired"
      :aria-describedby="ariaDescribedBy"
      @input="onMultiLangInput"
      @change="onChange"
    />

    <language-selector
      v-if="languageSelectorPosition === 'bottom' && currentLang"
      v-model="currentLang"
      :options="languageOptions"
      :class="sc('efi-mt-2')"
    />
  </div>

  <!-- A password field: the reveal button is joined to the input (shared border, outer corners rounded). -->
  <div v-else-if="revealable" :class="sc('efi-input-group', 'efi-input-group--joined', 'efi-reveal-group')">
    <input
      :id="id"
      :type="type"
      :value="safeValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :minlength="minLength"
      :maxlength="maxLength"
      :pattern="pattern"
      :autocomplete="autocomplete"
      :class="[sc('efi-control'), { 'is-invalid': errorMessage }]"
      :aria-invalid="ariaInvalid"
      :aria-required="ariaRequired"
      :aria-describedby="ariaDescribedBy"
      @input="onInput"
      @change="onChange"
    />
    <div :class="sc('efi-input-group__append')">
      <button
        type="button"
        class="efi-password-reveal"
        :class="sc('efi-btn efi-btn--outline-secondary')"
        :disabled="disabled"
        :aria-label="revealLabel"
        :title="revealLabel"
        :aria-controls="id"
        @click="$emit('toggle-reveal')"
      >
        <reveal-icon :revealed="revealed" />
      </button>
    </div>
  </div>

  <input
    v-else
    :id="id"
    :type="type"
    :value="safeValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :minlength="minLength"
    :maxlength="maxLength"
    :pattern="pattern"
    :autocomplete="autocomplete"
    :class="[sc('efi-control'), { 'is-invalid': errorMessage }]"
    :aria-invalid="ariaInvalid"
    :aria-required="ariaRequired"
    :aria-describedby="ariaDescribedBy"
    @input="onInput"
    @change="onChange"
  />
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import LanguageSelector from '../../../common/LanguageSelector.vue';
import RevealIcon from '../RevealIcon.vue';
import { useMultiLang } from '../../../../composables/useMultiLang';
import { useShellClasses } from '../../../../composables/useShellClasses';

const targetValue = (event: Event): string => (event.target as HTMLInputElement).value;

type LanguageOption = {
  value: string;
  text: string;
};

export default defineComponent({
  name: 'NativeTextInput',

  components: {
    LanguageSelector,
    RevealIcon
  },

  props: {
    id: String,
    modelValue: [String, Object, Array] as PropType<string | Record<string, string> | any[]>,
    type: {
      type: String,
      default: 'text'
    },
    placeholder: String,
    disabled: Boolean,
    readonly: Boolean,
    required: Boolean,
    minLength: Number,
    maxLength: Number,
    pattern: String,
    autocomplete: String,
    errorMessage: String,
    errorId: { type: String, default: '' },
    // A password field: the form asks the adapter for the reveal button joined to the input.
    revealable: Boolean,
    revealLabel: { type: String, default: '' },
    // the password is currently shown: the reveal icon is the crossed-out eye
    revealed: Boolean,
    // ids of the field's error and help text, built by the form; wins over the errorId-only legacy value
    ariaDescribedby: { type: String, default: undefined },
    multiLang: Boolean,
    currentLanguage: {
      type: String,
      default: 'en'
    },
    availableLanguages: {
      type: Array as PropType<string[]>,
      default: () => ['en', 'uk']
    },
    languageSelectorPosition: {
      type: String as PropType<'prepend' | 'append' | 'top' | 'bottom' | 'none'>,
      default: 'append',
      validator: (value: string) => ['prepend', 'append', 'top', 'bottom', 'none'].includes(value)
    }
  },

  emits: ['update:modelValue', 'change', 'update:currentLanguage', 'toggle-reveal'],

  setup(props) {
    const { sc } = useShellClasses();
    const multiLangComposable = props.multiLang
      ? useMultiLang({
          // Pass getters so useMultiLang reacts to prop changes (reactive bridge).
          modelValue: () => props.modelValue,
          multiLang: props.multiLang,
          currentLanguage: () => props.currentLanguage,
          availableLanguages: props.availableLanguages
        })
      : null;

    return {
      sc,
      currentLang: multiLangComposable?.currentLang,
      translatedValue: multiLangComposable?.translatedValue,
      languageOptions: multiLangComposable?.languageOptions,
      toMultiLangValue: multiLangComposable?.handleMultiLangInput
    };
  },

  computed: {
    safeValue() {
      if (this.modelValue === null || this.modelValue === undefined) {
        return '';
      }

      if (typeof this.modelValue === 'object' && !Array.isArray(this.modelValue)) {
        return '';
      }

      return String(this.modelValue);
    },

    ariaInvalid(): 'true' | undefined {
      return this.errorMessage ? 'true' : undefined;
    },

    ariaRequired(): 'true' | undefined {
      return this.required ? 'true' : undefined;
    },

    // Id of the rendered error text: an explicitly provided errorId always wins, else the legacy
    // `${id}_error`; omitted when there is no error or no id at all.
    ariaDescribedBy(): string | undefined {
      if (this.ariaDescribedby) {
        return this.ariaDescribedby;
      }

      return this.errorMessage ? this.errorId || (this.id ? `${this.id}_error` : undefined) : undefined;
    }
  },

  methods: {
    handleMultiLangInput(value: string) {
      if (this.toMultiLangValue) {
        this.$emit('update:modelValue', this.toMultiLangValue(value));
      }
    },

    onMultiLangInput(event: Event) {
      this.handleMultiLangInput(targetValue(event));
    },

    onInput(event: Event) {
      this.handleInput(targetValue(event));
    },

    onChange(event: Event) {
      this.handleChange(targetValue(event));
    },

    handleInput(value: string) {
      this.$emit('update:modelValue', value);
    },

    handleChange(value: string) {
      this.$emit('change', value);
    }
  }
});
</script>

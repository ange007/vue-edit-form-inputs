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
      :class="sc('efi-input-group', 'efi-input-group--joined', 'efi-input-group--start')"
    >
      <language-selector
        v-if="languageSelectorPosition === 'prepend' && currentLang"
        :model-value="currentLang"
        :options="languageOptions"
        @update:model-value="currentLang = $event"
      />

      <textarea
        :id="id"
        :value="translatedText"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :rows="rows"
        :maxlength="maxLength"
        :class="[sc('efi-control'), { 'is-invalid': errorMessage }]"
        @input="onMultiLangInput"
        @change="onMultiLangChange"
      ></textarea>

      <language-selector
        v-if="languageSelectorPosition === 'append' && currentLang"
        :model-value="currentLang"
        :options="languageOptions"
        @update:model-value="currentLang = $event"
      />
    </div>

    <textarea
      v-else
      :id="id"
      :value="translatedText"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :rows="rows"
      :maxlength="maxLength"
      :class="[sc('efi-control'), { 'is-invalid': errorMessage }]"
      @input="onMultiLangInput"
      @change="onMultiLangChange"
    ></textarea>

    <language-selector
      v-if="languageSelectorPosition === 'bottom' && currentLang"
      v-model="currentLang"
      :options="languageOptions"
      :class="sc('efi-mt-2')"
    />
  </div>

  <textarea
    v-else
    :id="id"
    :value="safeValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :rows="rows"
    :maxlength="maxLength"
    :class="[sc('efi-control'), { 'is-invalid': errorMessage }]"
    @input="onInput"
    @change="onChange"
  ></textarea>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import LanguageSelector from '../../../common/LanguageSelector.vue';
import { useMultiLang } from '../../../../composables/useMultiLang';
import { useShellClasses } from '../../../../composables/useShellClasses';
import { toTextValue } from '../../../../composables/baseInput';

const targetValue = (event: Event): string => (event.target as HTMLTextAreaElement).value;

type LanguageOption = {
  value: string;
  text: string;
};

export default defineComponent({
  name: 'NativeTextareaInput',

  components: {
    LanguageSelector
  },

  props: {
    id: String,
    modelValue: [String, Object, Array] as PropType<string | Record<string, string> | any[]>,
    placeholder: String,
    disabled: Boolean,
    readonly: Boolean,
    required: Boolean,
    rows: {
      type: Number,
      default: 3
    },
    maxLength: Number,
    errorMessage: String,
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
      default: 'top',
      validator: (value: string) => ['prepend', 'append', 'top', 'bottom', 'none'].includes(value)
    }
  },

  emits: ['update:modelValue', 'change', 'update:currentLanguage'],

  setup(props) {
    const { sc } = useShellClasses();
    const multiLangComposable = props.multiLang
      ? useMultiLang({
          modelValue: () => props.modelValue,
          multiLang: props.multiLang,
          currentLanguage: () => props.currentLanguage,
          availableLanguages: props.availableLanguages,
          languageSelectorPosition: props.languageSelectorPosition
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
    translatedText(): string {
      return toTextValue(this.translatedValue);
    },

    safeValue() {
      if (this.modelValue === null || this.modelValue === undefined) {
        return '';
      }

      if (typeof this.modelValue === 'object' && !Array.isArray(this.modelValue)) {
        return '';
      }

      return String(this.modelValue);
    }
  },

  methods: {
    handleMultiLangInput(value: string) {
      if (this.toMultiLangValue) {
        this.$emit('update:modelValue', this.toMultiLangValue(value));
      }
    },

    handleMultiLangChange(value: string) {
      if (this.toMultiLangValue) {
        this.$emit('change', this.toMultiLangValue(value));
      }
    },

    onMultiLangInput(event: Event) {
      this.handleMultiLangInput(targetValue(event));
    },

    onMultiLangChange(event: Event) {
      this.handleMultiLangChange(targetValue(event));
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

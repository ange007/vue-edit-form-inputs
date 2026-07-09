<!-- Native HTML adapter for Text Input with multiLang support -->
<template>
  <div v-if="multiLang">
    <!-- Language selector at top -->
    <language-selector
      v-if="languageSelectorPosition === 'top' && currentLang"
      :model-value="currentLang"
      :options="languageOptions"
      class="mb-2"
      @input="currentLang = $event"
    />

    <!-- Input with div wrapper for append/prepend -->
    <div
      v-if="languageSelectorPosition === 'append' || languageSelectorPosition === 'prepend'"
      class="input-group-native"
    >
      <!-- Prepend selector -->
      <language-selector
        v-if="languageSelectorPosition === 'prepend' && currentLang"
        :model-value="currentLang"
        :options="languageOptions"
        @input="currentLang = $event"
      />

      <!-- Input field -->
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
        class="form-control-native"
        :class="{ 'is-invalid': errorMessage }"
        @input="val => handleMultiLangInput(val.target.value)"
        @change="val => handleChange(val.target.value)"
      />

      <!-- Append selector -->
      <language-selector
        v-if="languageSelectorPosition === 'append' && currentLang"
        :model-value="currentLang"
        :options="languageOptions"
        @input="currentLang = $event"
      />
    </div>

    <!-- Input without wrapper for top/bottom -->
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
      class="form-control-native"
      :class="{ 'is-invalid': errorMessage }"
      @input="val => handleMultiLangInput(val.target.value)"
      @change="val => handleChange(val.target.value)"
    />

    <!-- Language selector at bottom -->
    <language-selector
      v-if="languageSelectorPosition === 'bottom' && currentLang"
      v-model="currentLang"
      :options="languageOptions"
      class="mt-2"
    />
  </div>

  <!-- Single language -->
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
    class="form-control-native"
    :class="{ 'is-invalid': errorMessage }"
    :aria-invalid="errorMessage ? 'true' : 'false'"
    :aria-required="required ? 'true' : undefined"
    :aria-describedby="errorMessage && id ? `${id}_error` : undefined"
    @input="val => handleInput(val.target.value)"
    @change="val => handleChange(val.target.value)"
  />
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import LanguageSelector from '../../../common/LanguageSelector.vue';
import { useMultiLang } from '../../../../composables/useMultiLang';

type LanguageOption = {
  value: string;
  text: string;
};

export default defineComponent({
  name: 'NativeTextInput',

  components: {
    LanguageSelector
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

  emits: ['update:modelValue', 'change', 'update:currentLanguage'],

  setup(props, { emit }) {
    const multiLangComposable = props.multiLang
      ? useMultiLang({
          // Pass getters so useMultiLang reacts to prop changes (reactive bridge).
          modelValue: () => props.modelValue,
          multiLang: props.multiLang,
          currentLanguage: () => props.currentLanguage,
          availableLanguages: props.availableLanguages
        })
      : null;

    const handleMultiLangInput = (value: string) => {
      if (!multiLangComposable) {
return;
}

      const multiLangValue = multiLangComposable.handleMultiLangInput(value);

      emit('update:modelValue', multiLangValue);
    };

    const handleMultiLangChange = (value: string) => {
      if (!multiLangComposable) {
return;
}

      const multiLangValue = multiLangComposable.handleMultiLangInput(value);

      emit('change', multiLangValue);
    };

    return {
      currentLang: multiLangComposable?.currentLang,
      translatedValue: multiLangComposable?.translatedValue,
      languageOptions: multiLangComposable?.languageOptions,
      handleMultiLangInput,
      handleMultiLangChange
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
    }
  },

  methods: {
    handleInput(value: string) {
      this.$emit('update:modelValue', value);
    },

    handleChange(value: string) {
      this.$emit('change', value);
    }
  }
});
</script>

<style src="../../../../styles/native-input.scss" lang="scss" scoped></style>

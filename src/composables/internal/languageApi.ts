import type { Ref } from 'vue';

export function createLanguageApi(
  currentLang: Ref<string>,
  inputLanguages: Ref<Record<string, string>>
) {
  return {
    onLanguageChange(lang: string) {
      currentLang.value = lang;
    },
    onInputLanguageChange(lang: string, input: any) {
      const key = input && input.getKey ? input.getKey() : '';

      if (!key) {
        return;
      }

      // Vue 2 reactivity: assigning a NEW key on ref({}).value doesn't trigger
      // reactive consumers. Spread-replace so dependents re-bind.
      inputLanguages.value = { ...inputLanguages.value, [key]: lang };
    }
  };
}

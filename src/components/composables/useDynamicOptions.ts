import { ref } from 'vue';

export function useDynamicOptions(props: any, composable: any, ctx?: { inheritedLang?: any }) {
  // IMPORTANT (Vue 2 reactivity): ref({}) + spread-replace, NOT reactive({}).
  // In Vue 2.7, adding a NEW key to reactive() without Vue.set doesn't trigger updates.
  const dynamicOptions = ref<Record<string, any[]>>({});

  const handleLoadData = (payload: any) => {
    // Support both { targetKey, options } and legacy SelectSearchPlugin { targetField, data }
    const key = payload.targetKey || payload.targetField;
    const opts = payload.options || payload.data || [];

    if (key) {
dynamicOptions.value = { ...dynamicOptions.value, [key]: opts };
}
  };

  const getInputPropsWithDynamic = (input: any) => {
    const inputProps = composable.getInputProps(input);
    const key = input.getKey ? input.getKey() : null;

    if (key) {
      inputProps.fieldKey = key;
      if (!inputProps.name) {
inputProps.name = key;
}

      if (dynamicOptions.value[key] !== undefined) {
        // The select renders its choices from the `items` prop (not `options`),
        // so set both — otherwise dynamically-loaded dependent options (via
        // dataUrls / load-data) never appeared in the select.
        inputProps.items = dynamicOptions.value[key];
        inputProps.options = dynamicOptions.value[key];
      }
    }

    if (props.httpGet) {
inputProps.httpGet = props.httpGet;
}

    // Respect per-input language already set by getInputProps (from inputLanguages map).
    // Fall back to global currentLang only when no per-input lang was assigned.
    if (inputProps.currentLanguage === undefined) {
      inputProps.currentLanguage = composable.currentLang.value;
    }

    if (props.options?.locale && !inputProps.locale) {
inputProps.locale = props.options.locale;
}

    // Form-level lang selector: when EditFormInputs renders top selector (isMultiLang=true),
    // suppress per-input lang selectors to avoid duplication. Per-input multilang fields
    // still react to currentLanguage prop (reactive above).
    const isMultiLang = props.isMultiLang === true
      || (props.options && props.options.isMultiLang === true)
      || !!ctx?.inheritedLang;

    if (isMultiLang) {
      inputProps.languageSelectorPosition = 'none';
    }

    return inputProps;
  };

  return { dynamicOptions, handleLoadData, getInputPropsWithDynamic };
}

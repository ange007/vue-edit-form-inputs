import { computed } from 'vue-demi';
import { createAdapter } from '../../adapters';

export function useResolvedProps(props: any) {
  const componentOptions = computed(() => {
    const base = { isFlatten: true };
    const opt = props.options || {};
    const top: Record<string, any> = {};

    if (props.isFlatten !== undefined) {
top.isFlatten = props.isFlatten;
}

    if (typeof props.isMultiLang === 'boolean') {
top.isMultiLang = props.isMultiLang;
}

    if (Array.isArray(props.langList)) {
top.langList = props.langList;
}

    return Object.assign({}, base, opt, top);
  });

  const resolvedIsMultiLang = computed(() => {
    if (typeof props.isMultiLang === 'boolean') {
return props.isMultiLang;
}

    return !!(props.options && props.options.isMultiLang);
  });

  const resolvedLangList = computed(() => {
    if (Array.isArray(props.langList) && props.langList.length) {
return props.langList;
}

    if (props.options && Array.isArray(props.options.langList) && props.options.langList.length) {
      return props.options.langList;
    }

    return [
      { value: 'en', text: 'English' },
      { value: 'uk', text: 'Українська' }
    ];
  });

  const resolvedAdapter = computed(() => {
    if (typeof props.uiAdapter === 'string') {
return createAdapter(props.uiAdapter);
}

    return props.uiAdapter;
  });

  return { componentOptions, resolvedIsMultiLang, resolvedLangList, resolvedAdapter };
}

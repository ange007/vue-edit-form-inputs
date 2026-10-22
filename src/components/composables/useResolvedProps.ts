import { computed, unref } from 'vue';
import { createAdapter } from '../../adapters';

export function useResolvedProps(props: any, adapterName?: any) {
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

    // Structure components (List/Tabs/Columns/Section/SwitchSection/
    // MultiLangSection/CompactList) read their own UI-chrome locale via
    // `this.options?.locale` (see List/index.vue's `t()`/`getEFITexts()`) —
    // without this, the top-level `<edit-form-inputs :locale="...">` prop
    // never reached them, so "No items yet"/"Add Item"/etc. silently stayed
    // in English regardless of the host's locale.
    if (props.locale) {
top.locale = props.locale;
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
    // The owner's adapter name has a higher priority than the raw prop: the
    // prop is null when the owner has not chosen anything, and then the
    // component follows the adapter that the plugin installed (see
    // EditFormInputs.vue).
    const source = adapterName !== undefined ? unref(adapterName) : props.uiAdapter;

    if (typeof source === 'string' && source) {
      return createAdapter(source);
    }

    // The adapter OBJECT is the owner's own adapter: either a custom one, or a
    // registry entry installed by the plugin. It is taken as is: rebuilding it
    // by name would drop the custom implementation.
    if (source && typeof source === 'object') {
      return source;
    }

    return createAdapter('native');
  });

  return { componentOptions, resolvedIsMultiLang, resolvedLangList, resolvedAdapter };
}

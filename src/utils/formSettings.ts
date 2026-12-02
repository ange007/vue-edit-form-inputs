import type { LangMode } from './form/inputValue';

/** The name of an adapter (a name or an adapter object); 'native' without one. */
export function adapterNameOf(source: unknown): string {
  if (typeof source === 'string' && source) {
    return source;
  }

  if (source && typeof source === 'object' && (source as { name?: string }).name) {
    return (source as { name: string }).name;
  }

  return 'native';
}

/**
 * `is-multi-lang` and `options.isMultiLang` are the same switch. A nested form (structures hand their options down,
 * `isMultiLang` among them) takes only the prop: it inherits the outer form's language and draws no selector of its own.
 */
export function isMultiLangForm(
  props: { isMultiLang?: boolean; options?: Record<string, any> },
  nested: boolean
): boolean {
  if (nested) {
    return props.isMultiLang === true;
  }

  return props.isMultiLang === true || !!(props.options && props.options.isMultiLang);
}

/**
 * How a form relates to languages:
 * - 'form': multilingual (or nested in such a form): the form selector is the only language choice, a translatable
 *   field shows the language badge;
 * - 'section': below a MultiLangSection, whose tabs choose the language and whose data is per language already;
 * - 'field': an ordinary form, each `multi_lang` field has its own language switch.
 */
export function resolveLangMode(multiLangForm: boolean, inherited: unknown): LangMode {
  if (inherited === 'section') {
    return 'section';
  }

  return multiLangForm || inherited === 'form' ? 'form' : 'field';
}

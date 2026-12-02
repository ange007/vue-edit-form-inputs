/**
 * The language tabs of a MultiLangSection, shared by its four adapters.
 *
 * The section builds one entry per language (code, label, whether the language holds a value, the DOM id, the
 * accessible name) and hands the list to the adapter as `tabs`; an adapter draws the entries in its framework's
 * tab markup. An adapter registered by a host that still passes only `languages` gets the same entries built
 * from those (no filled state, plain names).
 */
export interface LanguageTab {
  lang: string;
  label: string;
  filled: boolean;
  id: string;
  /** "English - filled": the language and whether it holds a value. */
  ariaLabel: string;
}

export interface TabSource {
  tabs?: LanguageTab[];
  languages?: unknown[];
  languageLabels?: Record<string, string>;
}

const codeOf = (lang: any): string => String(typeof lang === 'string' ? lang : (lang?.value ?? lang?.code ?? ''));

export function resolveTabs(source: TabSource): LanguageTab[] {
  if (Array.isArray(source.tabs) && source.tabs.length > 0) {
    return source.tabs;
  }

  return (source.languages || []).map(entry => {
    const lang = codeOf(entry);
    const label = (source.languageLabels && source.languageLabels[lang]) || lang.toUpperCase();

    return { lang, label, filled: false, id: '', ariaLabel: label };
  });
}

/** The tab a key moves to: arrows to the neighbour (wrapping), Home / End to the ends; null for any other key. */
export function neighbourLanguage(tabs: LanguageTab[], current: string, key: string): string | null {
  const index = tabs.findIndex(tab => tab.lang === current);

  if (tabs.length === 0 || index < 0) {
    return null;
  }

  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return tabs[(index + 1) % tabs.length].lang;
    case 'ArrowLeft':
    case 'ArrowUp':
      return tabs[(index - 1 + tabs.length) % tabs.length].lang;
    case 'Home':
      return tabs[0].lang;
    case 'End':
      return tabs[tabs.length - 1].lang;
    default:
      return null;
  }
}

/** Keyboard on a tab (roving tabindex): moves the selection and the focus together. */
export function onTabKeydown(
  event: KeyboardEvent,
  tabs: LanguageTab[],
  current: string,
  change: (lang: string) => void
): void {
  const next = neighbourLanguage(tabs, current, event.key);

  if (next === null || next === current) {
    return;
  }

  event.preventDefault();
  change(next);

  const list = (event.currentTarget as HTMLElement | null)?.closest('[role="tablist"]');

  setTimeout(() => (list?.querySelector(`[role="tab"][data-lang="${next}"]`) as HTMLElement | null)?.focus(), 0);
}

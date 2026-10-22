/**
 * Built-in locale texts for EFI structure components and inputs.
 * These are internal UI labels (buttons, empty states, etc.) — NOT field labels/values.
 *
 * Usage: getEFITexts(locale).list.addItem
 * Locale is read from options.locale (e.g. 'uk', 'en').
 */

const EFI_TEXTS = {
  en: {
    list: {
      addItem: 'Add Item',
      clearAll: 'Clear All',
      sort: 'Sort',
      doneSort: 'Done',
      items: 'items',
      emptyText: 'No items yet. Click to add the first item.',
      itemLabel: 'Item {index}'
    },
    checkboxGroup: {
      selectAll: 'Select All',
      unselectAll: 'Unselect All'
    },
    dateRange: {
      to: 'to'
    },
    compactList: {
      addItem: 'Add',
      emptyText: 'No items'
    }
  },
  uk: {
    list: {
      addItem: 'Додати',
      clearAll: 'Очистити все',
      sort: 'Сортувати',
      doneSort: 'Готово',
      items: 'елем.',
      emptyText: 'Список порожній. Натисніть, щоб додати перший елемент.',
      itemLabel: 'Елемент {index}'
    },
    checkboxGroup: {
      selectAll: 'Вибрати все',
      unselectAll: 'Зняти вибір'
    },
    dateRange: {
      to: 'до'
    },
    compactList: {
      addItem: 'Додати',
      emptyText: 'Немає елементів'
    }
  }
} as const;

export type EFILocale = keyof typeof EFI_TEXTS
export type EFITexts = typeof EFI_TEXTS.en

export function getEFITexts(locale?: string | null): EFITexts {
  const lang = ((locale || 'en').split('-')[0]) as EFILocale;

  return ((EFI_TEXTS as unknown) as Record<string, EFITexts>)[lang] || EFI_TEXTS.en;
}

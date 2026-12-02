/**
 * Choice-field option normalized to `{ value, text, ... }`. The server sends `{value, text}`, `{value, label}`
 * or `{value, html}`; bootstrap-vue-next reads only `text`, so every adapter gets the same shape:
 * `text` comes from `text` -> `label` -> value, other keys (`html`, `disabled`, ...) are kept.
 */
export interface NormalizedOption {
  value: any;
  text: string;
  disabled?: boolean;
  html?: string;
  [key: string]: any;
}

export function normalizeOption(option: any): NormalizedOption {
  if (option === null || option === undefined) {
    return { value: option, text: '' };
  }

  if (typeof option !== 'object') {
    return { value: option, text: String(option) };
  }

  const value = option.value ?? null;

  return {
    ...option,
    value,
    text: optionText(option),
    disabled: option.disabled ?? false
  };
}

export function normalizeOptions(options: any): NormalizedOption[] {
  if (!Array.isArray(options)) {
    return [];
  }

  return options.map(normalizeOption);
}

/**
 * The visible text of one choice option, the same on every adapter and every choice input:
 * `text`, else `label`, else the value. A scalar option is its own text; a missing one is ''.
 */
export function optionText(option: any): string {
  if (option === null || option === undefined) {
    return '';
  }

  if (typeof option !== 'object') {
    return String(option);
  }

  return String(option.text ?? option.label ?? option.value ?? '');
}

/** The value of one choice option: `value` of an object option, the option itself when it is a scalar. */
export function optionValue(option: any): any {
  return option !== null && typeof option === 'object' ? (option.value ?? null) : option;
}

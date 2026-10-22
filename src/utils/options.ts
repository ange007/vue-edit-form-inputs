/**
 * List of options for choice fields (select, radio, checkbox-group).
 *
 * The server sends options in whatever shape its field class produced:
 * `{value, text}` (simple shape), `{value, label}` (select shape from
 * InputsBuilder) or `{value, html}` (checkbox-group with a colored badge).
 *
 * bootstrap-vue-next takes the option label from `text` (its `text-field` by
 * default) and knows nothing about `label` — so an option that had only
 * `label` came out with its VALUE: the group filter showed "2", "3",
 * "4" instead of the group names. The bootstrap-vue 2 adapters normalized the
 * options themselves; the bootstrap-vue-next adapters passed them through
 * as-is — so the same list looked different depending on which adapter the
 * application picked.
 *
 * One normalizer for all: `text` is taken from `text` → `label` → value,
 * and all other keys (`html`, `disabled`, …) are kept.
 */
export interface NormalizedOption {
  value: any
  text: string
  disabled?: boolean
  html?: string
  [key: string]: any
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
    text: option.text ?? option.label ?? String(value ?? ''),
    disabled: option.disabled ?? false,
  };
}

export function normalizeOptions(options: any): NormalizedOption[] {
  if (!Array.isArray(options)) {
    return [];
  }

  return options.map(normalizeOption);
}

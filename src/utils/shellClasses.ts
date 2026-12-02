/** The form shell's class names: the `efi-*` -> Bootstrap class map and the class-list builder (pure, no Vue). */
export type ClassValue = string | undefined | null | false | Record<string, any> | ClassValue[];

/** `efi-*` class -> the Bootstrap class(es) of the same element. */
export const BOOTSTRAP_CLASS_MAP: Readonly<Record<string, string>> = Object.freeze({
  'efi-label': 'form-label',
  'efi-feedback': 'invalid-feedback d-block',
  'efi-help': 'form-text text-muted',
  'efi-muted': 'text-muted',
  'efi-small': 'small',
  'efi-loading': 'text-center my-3',
  'efi-loading__text': 'mt-2',
  'efi-spinner': 'spinner-border',
  'efi-spinner--sm': 'spinner-border-sm',
  'efi-sr-only': 'visually-hidden sr-only',
  'efi-mb-0': 'mb-0',
  'efi-mb-2': 'mb-2',
  'efi-mb-3': 'mb-3',
  'efi-mt-1': 'mt-1',
  'efi-mt-2': 'mt-2',
  'efi-me-1': 'me-1',
  'efi-me-2': 'me-2',
  'efi-ms-1': 'ms-1',
  'efi-ms-2': 'ms-2',
  'efi-p-2': 'p-2',
  'efi-border': 'border',
  'efi-rounded': 'rounded',
  'efi-bold': 'fw-bold',
  'efi-semibold': 'fw-semibold',
  'efi-check': 'form-check',
  'efi-check--inline': 'form-check-inline',
  'efi-check__input': 'form-check-input',
  'efi-check__label': 'form-check-label',
  'efi-switch': 'form-switch',
  'efi-control': 'form-control',
  'efi-control--mono': 'font-monospace',
  'efi-field-group': 'form-group',
  'efi-btn': 'btn',
  'efi-btn--sm': 'btn-sm',
  'efi-btn--primary': 'btn-primary',
  'efi-btn--danger': 'btn-danger',
  'efi-btn--link': 'btn-link',
  'efi-btn--outline-primary': 'btn-outline-primary',
  'efi-btn--outline-secondary': 'btn-outline-secondary',
  'efi-btn--outline-danger': 'btn-outline-danger',
  'efi-btn--outline-info': 'btn-outline-info',
  'efi-active': 'active',
  'efi-btn-group': 'btn-group',
  'efi-btn-group--sm': 'btn-group-sm',
  'efi-btn-group--vertical': 'btn-group-vertical',
  'efi-alert': 'alert',
  'efi-alert--info': 'alert-info',
  'efi-alert--success': 'alert-success',
  'efi-alert--danger': 'alert-danger',
  'efi-row': 'row',
  'efi-columns': 'row',
  'efi-col-half': 'col-md-6',
  'efi-input-group': 'input-group',
  'efi-input-group__prepend': 'input-group-prepend',
  'efi-input-group__append': 'input-group-append',
  'efi-card': 'card',
  'efi-card__header': 'card-header',
  'efi-card__body': 'card-body',
  'efi-flex': 'd-flex',
  'efi-flex--center': 'align-items-center',
  'efi-flex--start': 'align-items-start',
  'efi-gap-2': 'gap-2',
  'efi-grow': 'flex-grow-1',
  'efi-shrink-0': 'flex-shrink-0'
});

/** Does this adapter name (as `bootstrap3`, `bootstrap-vue3`, `bootstrap-vue`, `bootstrap-vue-next`) mean Bootstrap? */
export function isBootstrapAdapterName(name: unknown): boolean {
  return typeof name === 'string' && /bootstrap/i.test(name);
}

function flatten(value: ClassValue, out: string[]): void {
  if (!value) {
    return;
  }

  if (typeof value === 'string') {
    out.push(...value.split(/\s+/).filter(Boolean));
  } else if (Array.isArray(value)) {
    value.forEach(v => flatten(v, out));
  } else if (typeof value === 'object') {
    Object.keys(value).forEach(k => value[k] && out.push(...k.split(/\s+/).filter(Boolean)));
  }
}

/** The class list of an element: `efi-*` classes, plus their Bootstrap twins when `bootstrap` is true. */
export function shellClasses(bootstrap: boolean, ...values: ClassValue[]): string[] {
  const own: string[] = [];

  flatten(values, own);

  if (!bootstrap) {
    return own;
  }

  const result: string[] = [];

  for (const cls of own) {
    result.push(cls);

    const extra = BOOTSTRAP_CLASS_MAP[cls];

    if (extra) {
      result.push(...extra.split(' '));
    }
  }

  return [...new Set(result)];
}

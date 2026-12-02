/** Phone: digits, spaces, parentheses, dashes, dots and a leading `+`, 7-15 digits; empty passes. */
export function isPhone(value: unknown): boolean {
  if (value === null || value === undefined || value === '') {
    return true;
  }

  const s = String(value);
  const digits = s.replace(/\D/g, '');

  return digits.length >= 7 && digits.length <= 15 && /^\+?[\d\s().-]+$/.test(s);
}

/** At least 8 characters with an uppercase, a lowercase, a digit and a special character; empty passes. */
export function isStrongPassword(value: unknown): boolean {
  if (value === null || value === undefined || value === '') {
    return true;
  }

  const s = String(value);

  if (s.length < 8) {
    return false;
  }

  if (!/[A-Z]/.test(s)) {
    return false;
  }

  if (!/[a-z]/.test(s)) {
    return false;
  }

  if (!/[0-9]/.test(s)) {
    return false;
  }

  if (!/[!@#$%^&*()_\-+=\[\]{};:'",.<>?/`~\\]/.test(s)) {
    return false;
  }

  return true;
}

export const strongPassword = isStrongPassword;

/**
 * Passes when the file is at most `maxSize` bytes (`params[0]`, a number or numeric string). No usable limit
 * means unlimited; non-file values pass (empty is the job of `required`). `size` is read by duck typing, not
 * `instanceof File`, so plain `{ name, size, type }` objects validate the same (SSR, jsdom-free environments).
 */
export function isFileSizeValid(file: any, params?: any[]): boolean {
  if (!file || typeof file !== 'object') {
    return true;
  }

  const maxSize = Number(params?.[0]);

  if (!Number.isFinite(maxSize)) {
    return true;
  }

  const size = Number(file.size);

  return Number.isFinite(size) ? size <= maxSize : true;
}

/**
 * Parse an `accept` list (extensions, MIME types, `image/*`, `*`) into tokens. Commas are tolerated because
 * rule params are split on commas. `''` yields `['*']` (no restriction), null/undefined yield `[]` (rule not configured).
 */
export function parseAcceptTokens(accept: unknown): string[] {
  if (accept === null || accept === undefined) {
    return [];
  }

  const raw = String(accept).replace(/,/g, ' ').trim();

  if (raw === '') {
    return ['*'];
  }

  return raw.split(/\s+/).filter(t => t !== '');
}

function matchesMimeToken(mime: string, token: string): boolean {
  const cleanMime = mime.toLowerCase();
  const cleanToken = token.toLowerCase();

  if (cleanToken === '*' || cleanToken === '*/*') {
    return true;
  }

  const [type, subtype] = cleanMime.split('/');

  if (cleanToken === `${type}/*`) {
    return true;
  }

  return cleanToken === cleanMime || cleanToken === `${type}/${subtype}`;
}

/**
 * Passes when the file matches the accept list (native `accept` semantics): a token with `/` matches the file's
 * MIME type, any other token its extension (case-insensitive, `*.ext` accepted). A file with neither a type nor
 * an extension is rejected: only the browser picker can judge a file's kind. `name`/`type` are read by duck typing.
 */
export function isFileTypeValid(file: any, params?: any[] | string): boolean {
  if (!file || typeof file !== 'object') {
    return true;
  }

  const rawParams =
    params === undefined || params === null
      ? ''
      : Array.isArray(params)
        ? params.map(p => String(p)).join(' ')
        : String(params);
  const tokens = parseAcceptTokens(rawParams === '' ? undefined : rawParams);

  if (tokens.length === 0) {
    return true;
  }

  const mime = typeof file.type === 'string' ? file.type.trim() : '';
  const name = typeof file.name === 'string' ? file.name.trim() : '';
  const extMatch = name.lastIndexOf('.') > 0 ? name.slice(name.lastIndexOf('.')) : '';

  return tokens.some(token => {
    const clean = token.toLowerCase();

    if (clean === '*') {
      return true;
    }

    if (mime !== '' && clean.includes('/')) {
      return matchesMimeToken(mime, clean);
    }

    if (extMatch !== '' && (clean === `*${extMatch.toLowerCase()}` || clean === extMatch.toLowerCase())) {
      return true;
    }

    return false;
  });
}

/** Named rules for `ValidationEngine.registerRule`, e.g. `registerRule('phone', validationRules.phone)`. */
export const validationRules: Record<string, (value: any, params?: any[]) => boolean> = {
  phone: isPhone,
  strongPassword: isStrongPassword,
  isFileSizeValid,
  isFileTypeValid
};

/** Schema defaults merged with `existingData` (existing data takes precedence). */
export function extractSchemaDefaults(schema: any[], existingData: Record<string, any> = {}): Record<string, any> {
  if (!schema || schema.length === 0) {
    return { ...existingData };
  }

  const defaults: Record<string, any> = {};

  const processInput = (input: any) => {
    if (!input) {
      return;
    }

    const key = typeof input.getKey === 'function' ? input.getKey() : input.key;

    if (!key) {
      return;
    }

    const defaultValue = typeof input.getDefault === 'function' ? input.getDefault() : input.value;

    if (defaultValue !== undefined) {
      defaults[key] = defaultValue;
    }
  };

  const processSchema = (items: any[]) => {
    for (const item of items) {
      if (!item) {
        continue;
      }

      const type = item.type || (typeof item.getType === 'function' ? item.getType() : '');

      // `items` of option-bearing inputs holds the OPTIONS, not child inputs: recursing into it would skip the input's own default.
      const optionBearingTypes = [
        'select',
        'combobox',
        'select-search',
        'radio',
        'checkbox-group',
        'button-toggle-group',
        'tags'
      ];
      const nestedInputs = optionBearingTypes.includes(type)
        ? item.inputs || item.structure
        : item.inputs || item.structure || item.items;

      if (nestedInputs && Array.isArray(nestedInputs)) {
        processSchema(nestedInputs);
      } else if (['tabs', 'tab'].includes(type) && Array.isArray(item.tabs)) {
        for (const tab of item.tabs) {
          if (tab.inputs) {
            processSchema(tab.inputs);
          }
        }
      } else if (type === 'columns' && Array.isArray(item.columns)) {
        for (const col of item.columns) {
          if (col.inputs) {
            processSchema(col.inputs);
          }
        }
      } else {
        processInput(item);
      }
    }
  };

  processSchema(schema);

  return { ...defaults, ...existingData };
}

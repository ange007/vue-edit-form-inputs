interface ConvertOptions {
  useClearKey?: boolean;
  languages?: string[];
}

interface ModeOptions {
  isFlatten: boolean;
  useClearKey: boolean;
}

export function isMultiLangObject(obj: any, languages: string[] = ['en', 'uk']): boolean {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return false;
  }

  const keys = Object.keys(obj);

  if (keys.length === 0) {
    return false;
  }

  return keys.every(k => languages.includes(k));
}

export function convertStructuredToFlatten(data: any, options: ConvertOptions = {}): Record<string, any> {
  const { useClearKey = false, languages = ['en', 'uk'] } = options;
  const result: Record<string, any> = {};

  const flatten = (obj: any, prefix = '') => {
    if (!obj || typeof obj !== 'object') {
      return;
    }

    Object.keys(obj).forEach(key => {
      const value = obj[key];
      const newKey = useClearKey ? key : prefix ? `${prefix}.${key}` : key;

      if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        if (isMultiLangObject(value, languages)) {
          result[newKey] = value;
        } else {
          flatten(value, useClearKey ? prefix : prefix ? `${prefix}.${key}` : key);
        }
      } else {
        result[newKey] = value;
      }
    });
  };

  flatten(data);

  return result;
}

export function convertFlattenToStructured(data: any, options: ConvertOptions = {}): Record<string, any> {
  const { useClearKey = false } = options;
  const result: Record<string, any> = {};

  if (!data || typeof data !== 'object') {
    return result;
  }

  Object.keys(data).forEach(key => {
    const value = data[key];

    if (useClearKey || !key.includes('.')) {
      result[key] = value;
    } else {
      const parts = key.split('.');
      let current = result;

      for (let i = 0; i < parts.length - 1; i++) {
        const part = parts[i];

        if (!current[part]) {
          current[part] = {};
        }

        if (typeof current[part] !== 'object' || Array.isArray(current[part])) {
          console.warn(
            `[convertFlattenToStructured] Cannot create nested path for key "${key}", "${part}" is not an object`
          );

          return;
        }

        current = current[part];
      }

      current[parts[parts.length - 1]] = value;
    }
  });

  return result;
}

export function convertDataFormat(
  data: any,
  targetFormat: 'flatten' | 'structured',
  options: ConvertOptions = {}
): Record<string, any> {
  if (targetFormat === 'flatten') {
    return convertStructuredToFlatten(data, options);
  } else if (targetFormat === 'structured') {
    return convertFlattenToStructured(data, options);
  }

  console.warn(`[convertDataFormat] Unknown target format: "${targetFormat}"`);

  return data;
}

export function isFlattenFormat(data: any, languages: string[] = ['en', 'uk']): boolean {
  if (!data || typeof data !== 'object') {
    return false;
  }

  const keys = Object.keys(data);

  if (keys.length === 0) {
    return false;
  }

  return keys.some(key => {
    if (isMultiLangObject(data[key], languages)) {
      return false;
    }

    return key.includes('.');
  });
}

export function convertBetweenModes(
  data: any,
  fromOptions: ModeOptions,
  toOptions: ModeOptions,
  languages: string[] = ['en', 'uk']
): Record<string, any> {
  const { isFlatten: fromFlatten, useClearKey: fromClear } = fromOptions;
  const { isFlatten: toFlatten, useClearKey: toClear } = toOptions;

  if (!fromFlatten && !toFlatten) {
    return { ...data };
  }

  if (!fromFlatten && toFlatten) {
    return convertStructuredToFlatten(data, { useClearKey: toClear, languages });
  }

  if (fromFlatten && !toFlatten) {
    return convertFlattenToStructured(data, { useClearKey: fromClear });
  }

  if (fromFlatten && toFlatten && fromClear !== toClear) {
    const structured = convertFlattenToStructured(data, { useClearKey: fromClear });

    return convertStructuredToFlatten(structured, { useClearKey: toClear, languages });
  }

  return { ...data };
}

export default {
  isMultiLangObject,
  convertStructuredToFlatten,
  convertFlattenToStructured,
  convertDataFormat,
  isFlattenFormat,
  convertBetweenModes
};

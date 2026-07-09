/**
 * Utilities for converting between flatten and structured data formats
 */

interface ConvertOptions {
  useClearKey?: boolean
  languages?: string[]
}

interface ModeOptions {
  isFlatten: boolean
  useClearKey: boolean
}

/**
 * Checks whether an object is a multilang object (contains only language keys)
 */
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

/**
 * Converts structured data to flatten format
 */
export function convertStructuredToFlatten(data: any, options: ConvertOptions = {}): Record<string, any> {
  const { useClearKey = false, languages = ['en', 'uk'] } = options;
  const result: Record<string, any> = {};

  const flatten = (obj: any, prefix = '') => {
    if (!obj || typeof obj !== 'object') {
      return;
    }

    Object.keys(obj).forEach(key => {
      const value = obj[key];
      const newKey = useClearKey ? key : (prefix ? `${prefix}.${key}` : key);

      if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        // Keep multilang objects as-is
        if (isMultiLangObject(value, languages)) {
          result[newKey] = value;
        } else {
          // Recursively flatten nested objects
          flatten(value, useClearKey ? prefix : (prefix ? `${prefix}.${key}` : key));
        }
      } else {
        result[newKey] = value;
      }
    });
  };

  flatten(data);

  return result;
}

/**
 * Converts flatten data to structured format
 */
export function convertFlattenToStructured(data: any, options: ConvertOptions = {}): Record<string, any> {
  const { useClearKey = false } = options;
  const result: Record<string, any> = {};

  if (!data || typeof data !== 'object') {
    return result;
  }

  Object.keys(data).forEach(key => {
    const value = data[key];

    if (useClearKey || !key.includes('.')) {
      // No prefix or simple key — copy directly
      result[key] = value;
    } else {
      // Parse dot-separated key
      const parts = key.split('.');
      let current = result;

      for (let i = 0; i < parts.length - 1; i++) {
        const part = parts[i];

        if (!current[part]) {
          current[part] = {};
        }

        // Ensure current[part] is an object
        if (typeof current[part] !== 'object' || Array.isArray(current[part])) {
          console.warn(`[convertFlattenToStructured] Cannot create nested path for key "${key}", "${part}" is not an object`);

          return;
        }

        current = current[part];
      }

      current[parts[parts.length - 1]] = value;
    }
  });

  return result;
}

/**
 * Converts data between formats, automatically determining the direction
 */
export function convertDataFormat(data: any, targetFormat: 'flatten' | 'structured', options: ConvertOptions = {}): Record<string, any> {
  if (targetFormat === 'flatten') {
    return convertStructuredToFlatten(data, options);
  } else if (targetFormat === 'structured') {
    return convertFlattenToStructured(data, options);
  }

  console.warn(`[convertDataFormat] Unknown target format: "${targetFormat}"`);

  return data;
}

/**
 * Detects whether data is in flatten format (contains dot-separated keys)
 */
export function isFlattenFormat(data: any, languages: string[] = ['en', 'uk']): boolean {
  if (!data || typeof data !== 'object') {
    return false;
  }

  const keys = Object.keys(data);

  if (keys.length === 0) {
    return false;
  }

  // Check if at least one key contains a dot
  return keys.some(key => {
    // Skip multilang objects
    if (isMultiLangObject(data[key], languages)) {
      return false;
    }

    return key.includes('.');
  });
}

/**
 * Converts data from one flatten/useClearKey mode to another
 */
export function convertBetweenModes(
  data: any,
  fromOptions: ModeOptions,
  toOptions: ModeOptions,
  languages: string[] = ['en', 'uk']
): Record<string, any> {
  const { isFlatten: fromFlatten, useClearKey: fromClear } = fromOptions;
  const { isFlatten: toFlatten, useClearKey: toClear } = toOptions;

  console.log('[convertBetweenModes] Converting:',
    `Flatten=${fromFlatten},ClearKey=${fromClear}`,
    '→',
    `Flatten=${toFlatten},ClearKey=${toClear}`
  );

  // Structured → Structured (no change)
  if (!fromFlatten && !toFlatten) {
    return { ...data };
  }

  // Structured → Flatten
  if (!fromFlatten && toFlatten) {
    return convertStructuredToFlatten(data, { useClearKey: toClear, languages });
  }

  // Flatten → Structured
  if (fromFlatten && !toFlatten) {
    return convertFlattenToStructured(data, { useClearKey: fromClear });
  }

  // Flatten → Flatten (useClearKey change)
  if (fromFlatten && toFlatten && fromClear !== toClear) {
    // Convert to structured first, then back to flatten with the new option
    const structured = convertFlattenToStructured(data, { useClearKey: fromClear });

    return convertStructuredToFlatten(structured, { useClearKey: toClear, languages });
  }

  // Otherwise — no change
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

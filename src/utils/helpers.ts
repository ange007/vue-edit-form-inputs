import _ from 'lodash';

// Object and array utilities
export const objectUtils = {
  // Deep clone an object
  deepClone: <T>(obj: T): T => {
    return _.cloneDeep(obj);
  },

  // Deep merge objects
  deepMerge: <T extends Record<string, unknown>>(target: T, ...sources: Partial<T>[]): T => {
    return _.merge({}, target, ...sources);
  },

  // Check if an object is empty
  isEmpty: (obj: any): boolean => {
    return _.isEmpty(obj);
  },

  // Get value by path
  get: (obj: any, path: string, defaultValue?: any): any => {
    return _.get(obj, path, defaultValue);
  },

  // Set value by path
  set: (obj: any, path: string, value: any): void => {
    _.set(obj, path, value);
  },

  // Delete value by path
  unset: (obj: any, path: string): void => {
    _.unset(obj, path);
  },

  // Check if path exists
  has: (obj: any, path: string): boolean => {
    return _.has(obj, path);
  },

  // Get object keys
  keys: (obj: Record<string, unknown>): string[] => {
    return Object.keys(obj);
  },

  // Get object values
  values: <T>(obj: Record<string, T>): T[] => {
    return Object.values(obj);
  },

  // Filter object by predicate
  pickBy: <T>(obj: Record<string, T>, predicate: (value: T, key: string) => boolean): Record<string, T> => {
    return _.pickBy(obj, predicate);
  },

  // Pick specific keys from object
  pick: <T, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> => {
    return _.pick(obj, keys as string[]) as Pick<T, K>;
  },

  // Omit specific keys from object
  omit: <T extends Record<string, unknown>>(obj: T, keys: (keyof T)[]): Omit<T, keyof T> => {
    // lodash omit expects plain object, cast keys to string[] safely
    return _.omit(obj as Record<string, unknown>, keys.map(k => k as string)) as Omit<T, keyof T>;
  }
};

// Array utilities
export const arrayUtils = {
  // Check if value is an array
  isArray: (value: any): value is any[] => {
    return Array.isArray(value);
  },

  // Get unique values
  unique: <T>(array: T[]): T[] => {
    return _.uniq(array);
  },

  // Get unique values by key
  uniqueBy: <T>(array: T[], key: keyof T | ((item: T) => any)): T[] => {
    return _.uniqBy(array, key);
  },

  // Group array by key
  groupBy: <T>(array: T[], key: keyof T | ((item: T) => any)): Record<string, T[]> => {
    return _.groupBy(array, key);
  },

  // Sort array
  sortBy: <T>(array: T[], keys: (keyof T | ((item: T) => any))[]): T[] => {
    return _.sortBy(array, keys);
  },

  // Filter array
  filter: <T>(array: T[], predicate: (item: T, index: number) => boolean): T[] => {
    return array.filter(predicate);
  },

  // Find element in array
  find: <T>(array: T[], predicate: (item: T, index: number) => boolean): T | undefined => {
    return array.find(predicate);
  },

  // Check if all elements match predicate
  every: <T>(array: T[], predicate: (item: T, index: number) => boolean): boolean => {
    return array.every(predicate);
  },

  // Check if any element matches predicate
  some: <T>(array: T[], predicate: (item: T, index: number) => boolean): boolean => {
    return array.some(predicate);
  },

  // Split array into chunks
  chunk: <T>(array: T[], size: number): T[][] => {
    return _.chunk(array, size);
  }
};

// String utilities
export const stringUtils = {
  // Check if value is a string
  isString: (value: any): value is string => {
    return typeof value === 'string';
  },

  // Trim whitespace
  trim: (str: string): string => {
    return str.trim();
  },

  // Convert to camelCase
  camelCase: (str: string): string => {
    return _.camelCase(str);
  },

  // Convert to kebab-case
  kebabCase: (str: string): string => {
    return _.kebabCase(str);
  },

  // Convert to snake_case
  snakeCase: (str: string): string => {
    return _.snakeCase(str);
  },

  // Capitalize first letter
  capitalize: (str: string): string => {
    return _.capitalize(str);
  },

  // Convert to uppercase
  upperCase: (str: string): string => {
    return str.toUpperCase();
  },

  // Convert to lowercase
  lowerCase: (str: string): string => {
    return str.toLowerCase();
  },

  // Check if string is empty
  isEmpty: (str: string): boolean => {
    return !str || str.trim().length === 0;
  },

  // Truncate string to given length
  truncate: (str: string, length: number, suffix = '...'): string => {
    return _.truncate(str, { length, omission: suffix });
  },

  // Replace all occurrences
  replaceAll: (str: string, search: string, replace: string): string => {
    return str.split(search).join(replace);
  },

  // Generate random string
  random: (length = 8, charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'): string => {
    let result = '';

    for (let i = 0; i < length; i++) {
      result += charset.charAt(Math.floor(Math.random() * charset.length));
    }

    return result;
  }
};

// Number utilities
export const numberUtils = {
  // Check if value is a number
  isNumber: (value: any): value is number => {
    return typeof value === 'number' && !isNaN(value);
  },

  // Check if value is an integer
  isInteger: (value: any): value is number => {
    return Number.isInteger(value);
  },

  // Round to given decimal places
  round: (num: number, precision = 0): number => {
    return Math.round(num * Math.pow(10, precision)) / Math.pow(10, precision);
  },

  // Clamp number between min and max
  clamp: (num: number, min: number, max: number): number => {
    return Math.min(Math.max(num, min), max);
  },

  // Generate random float
  random: (min = 0, max = 1): number => {
    return Math.random() * (max - min) + min;
  },

  // Generate random integer
  randomInt: (min: number, max: number): number => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  },

  // Format number with locale
  format: (num: number, locale = 'en-US', options?: Intl.NumberFormatOptions): string => {
    return new Intl.NumberFormat(locale, options).format(num);
  }
};

// Date utilities
export const dateUtils = {
  // Check if value is a Date
  isDate: (value: any): value is Date => {
    return value instanceof Date && !isNaN(value.getTime());
  },

  // Format date
  format: (date: Date, locale = 'en-US', options?: Intl.DateTimeFormatOptions): string => {
    return new Intl.DateTimeFormat(locale, options).format(date);
  },

  // Parse date from string
  parse: (dateString: string): Date => {
    return new Date(dateString);
  },

  // Add days to date
  addDays: (date: Date, days: number): Date => {
    const result = new Date(date);

    result.setDate(result.getDate() + days);

    return result;
  },

  // Difference between dates in days
  diffInDays: (date1: Date, date2: Date): number => {
    const timeDiff = Math.abs(date2.getTime() - date1.getTime());

    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  },

  // Check if date is today
  isToday: (date: Date): boolean => {
    const today = new Date();

    return date.toDateString() === today.toDateString();
  },

  // Start of day
  startOfDay: (date: Date): Date => {
    const result = new Date(date);

    result.setHours(0, 0, 0, 0);

    return result;
  },

  // End of day
  endOfDay: (date: Date): Date => {
    const result = new Date(date);

    result.setHours(23, 59, 59, 999);

    return result;
  }
};

// Validation utilities
export const validationUtils = {
  // Validate email
  isEmail: (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return emailRegex.test(email);
  },

  // Validate URL
  isUrl: (url: string): boolean => {
    try {
      new URL(url);

      return true;
    } catch {
      return false;
    }
  },

  // Basic phone validation
  isPhone: (phone: string): boolean => {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;

    return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
  },

  // Check password strength (min 8 chars, upper/lower/digit/special)
  isStrongPassword: (password: string): boolean => {
    const strongRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    return strongRegex.test(password);
  },

  // Validate credit card number via Luhn algorithm
  isCreditCard: (cardNumber: string): boolean => {
    const num = cardNumber.replace(/\D/g, '');
    let sum = 0;
    let isEven = false;

    for (let i = num.length - 1; i >= 0; i--) {
      let digit = parseInt(num.charAt(i), 10);

      if (isEven) {
        digit *= 2;
        if (digit > 9) {
          digit -= 9;
        }
      }

      sum += digit;
      isEven = !isEven;
    }

    return sum % 10 === 0;
  }
};

// DOM utilities
export const domUtils = {
  // Check if running in a browser
  isBrowser: (): boolean => {
    return typeof window !== 'undefined';
  },

  // Query single element
  querySelector: (selector: string): Element | null => {
    return domUtils.isBrowser() ? document.querySelector(selector) : null;
  },

  // Query all elements
  querySelectorAll: (selector: string): NodeListOf<Element> | [] => {
    return domUtils.isBrowser() ? document.querySelectorAll(selector) : [];
  },

  // Add class to element
  addClass: (element: Element, className: string): void => {
    element.classList.add(className);
  },

  // Remove class from element
  removeClass: (element: Element, className: string): void => {
    element.classList.remove(className);
  },

  // Toggle class on element
  toggleClass: (element: Element, className: string): void => {
    element.classList.toggle(className);
  },

  // Check if element has class
  hasClass: (element: Element, className: string): boolean => {
    return element.classList.contains(className);
  },

  // Get element dimensions
  getElementSize: (element: Element): { width: number; height: number } => {
    const rect = element.getBoundingClientRect();

    return {
      width: rect.width,
      height: rect.height
    };
  },

  // Get element position
  getElementPosition: (element: Element): { top: number; left: number } => {
    const rect = element.getBoundingClientRect();

    return {
      top: rect.top + window.scrollY,
      left: rect.left + window.scrollX
    };
  }
};

// Event utilities
export const eventUtils = {
  // Add event listener
  addEventListener: (element: Element | Window, event: string, handler: EventListener, options?: AddEventListenerOptions): void => {
    element.addEventListener(event, handler, options);
  },

  // Remove event listener
  removeEventListener: (element: Element | Window, event: string, handler: EventListener): void => {
    element.removeEventListener(event, handler);
  },

  // Prevent default behavior
  preventDefault: (event: Event): void => {
    event.preventDefault();
  },

  // Stop event propagation
  stopPropagation: (event: Event): void => {
    event.stopPropagation();
  },

  // Debounce function
  debounce: <T extends (...args: any[]) => any>(func: T, delay: number): T => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (_.debounce(func, delay) as unknown) as T;
  },

  // Throttle function
  throttle: <T extends (...args: any[]) => any>(func: T, delay: number): T => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (_.throttle(func, delay) as unknown) as T;
  }
};

// Color utilities
export const colorUtils = {
  // Convert HEX to RGB
  hexToRgb: (hex: string): { r: number; g: number; b: number } | null => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);

    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  },

  // Convert RGB to HEX
  rgbToHex: (r: number, g: number, b: number): string => {
    return '#' + [r, g, b].map(x => {
      const hex = x.toString(16);

      return hex.length === 1 ? '0' + hex : hex;
    }).join('');
  },

  // Generate random color
  randomColor: (): string => {
    return '#' + Math.floor(Math.random() * 16777215).toString(16);
  }
};

// Schema utilities

/**
 * Extracts default values from a schema array, merged with existing data.
 * Replacement for the old readValuesFromList() utility.
 *
 * @param schema - Array of input schema definitions
 * @param existingData - Existing form data to merge with (takes precedence over schema defaults)
 * @returns Merged object with schema defaults + existing data
 */
export function extractSchemaDefaults(
  schema: any[],
  existingData: Record<string, any> = {}
): Record<string, any> {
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

      // For option-bearing inputs (select/radio/tags/…), `items` holds the OPTIONS,
      // not nested child inputs — so don't treat it as structure (that would recurse
      // into option objects, which have no `key`, and skip the input's OWN default).
      const optionBearingTypes = ['select', 'combobox', 'select-search', 'radio', 'checkbox-group', 'button-toggle-group', 'tags'];
      const nestedInputs = optionBearingTypes.includes(type)
        ? (item.inputs || item.structure)
        : (item.inputs || item.structure || item.items);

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

  // Existing data takes precedence over schema defaults
  return { ...defaults, ...existingData };
}

// File utilities
export const fileUtils = {
  // Format file size as human-readable string
  formatFileSize: (bytes: number): string => {
    if (bytes === 0) {
return '0 Bytes';
}

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  },

  // Get file extension
  getFileExtension: (filename: string): string => {
    return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2);
  },

  // Check if file is an image
  isImageFile: (filename: string): boolean => {
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp'];
    const extension = fileUtils.getFileExtension(filename).toLowerCase();

    return imageExtensions.includes(extension);
  },

  // Read file as Data URL
  readFileAsDataURL: (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
};

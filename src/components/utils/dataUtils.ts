/**
 * Utility functions for handling form data
 */
import _ from 'lodash';

export function getInputData(
  input: any,
  index: number,
  key: string,
  currentData: Record<string, any>,
  isFlatten: boolean
): any {
  let value;

  try {
    const lodashRef = typeof window !== 'undefined' && window._ ? window._ : _;

    if (lodashRef && typeof lodashRef.get === 'function') {
      value = lodashRef.get(currentData, key);
    }
  } catch (e) { /* noop */ }

  if (value === undefined) {
    if (isFlatten) {
      value = currentData[key];
    } else if (typeof key === 'string' && key.includes('.')) {
      const keys = key.split('.');
      let current = currentData;

      for (let i = 0; i < keys.length; i++) {
        if (current == null) {
break;
}

        current = current[keys[i]];
      }

      value = current;
    } else {
      value = currentData[key];
    }
  }

  if (value === undefined) {
    const schemaValue = input.getValue ? input.getValue() : undefined;

    if (schemaValue !== undefined) {
      value = schemaValue;
    } else {
      const inputType = input.getType ? input.getType() : 'text';
      const isMultiLang = input.getOption ? input.getOption('multiLang') === true : false;

      if (isMultiLang) {
        const langs = ['en', 'uk'];
        const multiLangObj: Record<string, string> = {};

        langs.forEach((lang: string) => {
          multiLangObj[lang] = '';
        });
        value = multiLangObj;
      } else {
        const typeDefaults: Record<string, any> = {
          text: '',
          email: '',
          password: '',
          number: 0,
          select: '',
          checkbox: false,
          radio: '',
          textarea: '',
          date: '',
          time: '',
          datetime: '',
          file: null,
          color: '#000000',
          range: 0,
          switch: false,
          multiselect: [],
          rating: 0,
          'spin-number': 0,
          map: {},
          'checkbox-group': [],
          tags: [],
          editor: '',
          code: '',
          button: null,
          image: null,
          'rich-text': ''
        };

        value = typeDefaults[inputType] ?? '';
      }
    }
  }

  // Convert strings to numbers for numeric fields
  if (input.getType && ['number', 'spin-number', 'range'].includes(input.getType())) {
    if (typeof value === 'string' && value !== '') {
      value = Number(value);
    } else if (typeof value === 'string' && value === '') {
      value = 0;
    }
  }

  return value;
}

export function updateDataFromInput(
  key: string,
  value: any,
  currentData: Record<string, any>,
  isFlatten: boolean
): Record<string, any> {
  const lodashRef = typeof window !== 'undefined' && window._ ? window._ : _;
  const newData = lodashRef.cloneDeep(currentData);

  if (isFlatten) {
    newData[key] = value;
  } else {
    const keys = key.split('.');
    let current = newData;

    for (let i = 0; i < keys.length - 1; i++) {
      if (!current[keys[i]]) {
        current[keys[i]] = {};
      }

      current = current[keys[i]];
    }

    current[keys[keys.length - 1]] = value;
  }

  return newData;
}

export function updateDataFromStructure(
  data: Record<string, any>,
  currentData: Record<string, any>,
  isFlatten: boolean,
  isStructure: boolean
): Record<string, any> {
  const lodashRef = typeof window !== 'undefined' && window._ ? window._ : _;

  let newData;

  if (isFlatten) {
    // Flat mode: shallow merge is sufficient since keys are flat strings
    newData = { ...currentData, ...data };
  } else {
    // Nested mode: always deep merge to preserve sibling data
    newData = lodashRef.merge({}, currentData, data);
  }

  return newData;
}

export function normalizeEventValue(value: any): any {
  if (value && typeof value === 'object') {
    if ('target' in value && value.target && 'value' in value.target) {
      return value.target.value;
    } else if ('detail' in value && value.detail !== undefined) {
      return value.detail;
    }
  }

  return value;
}

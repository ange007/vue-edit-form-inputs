/**
 * Utility functions for working with input keys and properties
 */

export function getInputKey(input: any, index: number, withId = false): string {
  const key = input.getKey ? input.getKey() : `input_${index}`;

  return withId ? `input_${key}_${index}` : key;
}

export function getInputProps(input: any, uiAdapter: any, resolvedIsMultiLang: boolean, currentLang: string, resolvedLangList: any[]): Record<string, any> {
  const props: Record<string, any> = {};

  if (!input || !input.schema) {
return props;
}

  const schema = input.schema;

  const commonProps = ['name', 'placeholder', 'disabled', 'readonly', 'required',
                      'helpText', 'errorMessage', 'class', 'style', 'adapter'];

  const typeProps = {
    'select': ['options', 'multiple', 'searchable', 'clearable', 'noOptionsText', 'searchUrl', 'searchParams'],
    'number': ['min', 'max', 'step', 'precision', 'format', 'allowNegative'],
    'range': ['min', 'max', 'step'],
    'date': ['min', 'max', 'range', 'type'],
    'time': ['min', 'max', 'step', 'range'],
    'file': ['accept', 'multiple', 'maxSize', 'maxFiles', 'showPreview'],
    'color': [],
    'switch': [],
    'checkbox': [],
    'radio': ['options'],
    'tags': ['options', 'separator', 'freeInput'],
    'text': ['multiLang', 'languageSelectorPosition'],
    'textarea': ['multiLang', 'languageSelectorPosition'],
    'editor': ['multiLang', 'languages', 'theme', 'readOnly', 'toolbar'],
    'code': ['language', 'height', 'theme'],
    'map': ['zoom'],
    'image': ['uploadUrl', 'uploadData', 'maxSize'],
    'button': ['variant', 'buttonStyle', 'size', 'link', 'linkTarget', 'icon', 'loading', 'loadingText'],
    'checkbox-group': ['options', 'inline', 'checkAll'],
    'spin-number': ['min', 'max', 'step']
  };

  commonProps.forEach(prop => {
    if (schema[prop] !== undefined) {
      props[prop] = schema[prop];
    }
  });

  const inputsNeedingType = ['text', 'email', 'password', 'url', 'tel', 'search', 'number', 'date', 'datetime', 'datetime-local', 'month', 'week'];

  if (schema.type && inputsNeedingType.includes(schema.type)) {
    props.type = schema.type;
  }

  const type = schema.type;

  if (typeProps[type]) {
    typeProps[type].forEach(prop => {
      if (schema[prop] !== undefined) {
        props[prop] = schema[prop];
      }
    });
  }

  Object.keys(schema).forEach(key => {
    if (key !== 'type' && key !== 'key' && key !== 'label' && props[key] === undefined) {
      props[key] = schema[key];
    }
  });

  if (!props.adapter && uiAdapter && uiAdapter.name) {
    props.adapter = uiAdapter.name;
  }

  if (resolvedIsMultiLang || schema.multiLang) {
    props.currentLanguage = currentLang;
    props.availableLanguages = resolvedLangList.map(l => l.value);
  }

  return props;
}

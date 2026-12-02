import { toRaw } from 'vue';
import { deriveControlAttributes } from './controlAttributes';
import { declaresProp } from './declaresProp';
import { isLazyComponent } from './lazyComponent';
import { resolveLocalizedOptions, resolveLocalizedText } from './localizedText';

type Props = Record<string, any>;

const SELECT_TYPES = ['select', 'combobox', 'select-search'];
const UPLOAD_TYPES = ['image', 'image-uploader', 'file'];
const TEXT_KEYS = ['placeholder', 'helpText', 'label', 'hint', 'description'];
const LIST_KEYS = ['options', 'items'];

/**
 * The form's own context and bookkeeping props, and the schema's `rules` (EFI's rule string; Vuetify's `rules` prop is
 * an array of functions and warns on it). A built-in input gets each only when it declares it: otherwise it would land
 * on its root as an HTML attribute (`fieldkey="radio"`, `input="[object Object]"`).
 */
export const INTERNAL_PROPS = [
  'input',
  'deepLevel',
  'requestParams',
  'uiAdapter',
  'fieldKey',
  'currentLanguage',
  'errorId',
  'rules',
  'adapter',
  'availableLanguages',
  'languageSelectorPosition'
];

export const INTERNAL_PROP_NAMES: ReadonlySet<string> = new Set(INTERNAL_PROPS);

const typeOf = (input: any): string => String(input && input.getType ? input.getType() : '');

/** The schema of a field as the form holds it (normalized). */
export function fieldSchema(input: any): Record<string, any> {
  if (input && typeof input.toObject === 'function') {
    return input.toObject();
  }

  return (input && input.schema) || {};
}

export interface FieldPropsContext {
  /** Options a field loaded for another field (`load-data`), by target key. */
  loadedOptions: Record<string, any[]>;
  /** The form's `options` prop. */
  formOptions: Record<string, any> | null | undefined;
  httpGet: unknown;
  currentLang: string;
  /** The UI locale: per-language texts resolve to it first. */
  locale: string | undefined;
  /** The form draws the language selector (multilingual, or nested in such a form). */
  formSelectsLanguage: boolean;
}

function applyFieldIdentity(props: Props, input: any, key: string): void {
  props.fieldKey = key;

  // What getInputProps already produced wins over the derived attributes.
  const controlAttributes = deriveControlAttributes(input);

  for (const attr of Object.keys(controlAttributes)) {
    if (props[attr] === undefined) {
      props[attr] = controlAttributes[attr];
    }
  }

  if (!props.name) {
    props.name = key;
  }

  if (props.required === true && props['aria-required'] === undefined) {
    props['aria-required'] = 'true';
  }
}

function applyLoadedOptions(props: Props, key: string, loaded: Record<string, any[]>): void {
  if (loaded[key] !== undefined) {
    // A select renders `items`, other choice inputs `options`.
    props.items = loaded[key];
    props.options = loaded[key];
  }
}

function applyFormSettings(props: Props, type: string, ctx: FieldPropsContext): void {
  const options = ctx.formOptions;

  if (options?.optionsSource && SELECT_TYPES.includes(type)) {
    props.formOptionsSource = options.optionsSource;
  }

  if (options && UPLOAD_TYPES.includes(type)) {
    const { upload, uploadUrl, uploadHeaders } = options;

    if (upload || uploadUrl || uploadHeaders) {
      props.formUpload = { upload, uploadUrl, uploadHeaders };
    }
  }

  if (ctx.httpGet) {
    props.httpGet = ctx.httpGet;
  }
}

function applyLanguage(props: Props, ctx: FieldPropsContext): void {
  // A language getInputProps chose for this field wins over the form's.
  if (props.currentLanguage === undefined) {
    props.currentLanguage = ctx.currentLang;
  }

  if (ctx.formOptions?.locale && !props.locale) {
    props.locale = ctx.formOptions.locale;
  }

  if (ctx.formSelectsLanguage) {
    props.languageSelectorPosition = 'none';
  }
}

function localizeTexts(props: Props, ctx: FieldPropsContext): void {
  for (const key of TEXT_KEYS) {
    if (props[key] !== undefined) {
      props[key] = resolveLocalizedText(props[key], ctx.locale, ctx.currentLang);
    }
  }

  for (const key of LIST_KEYS) {
    if (props[key] !== undefined) {
      props[key] = resolveLocalizedOptions(props[key], ctx.locale, ctx.currentLang);
    }
  }
}

/** `props` (getInputProps() of the field, changed in place) plus what the form adds: identity, loaded options, form settings, language, resolved texts. */
export function completeFieldProps(props: Props, input: any, ctx: FieldPropsContext): Props {
  const key = input.getKey ? input.getKey() : null;

  if (key) {
    applyFieldIdentity(props, input, key);
    applyLoadedOptions(props, key, ctx.loadedOptions);
  }

  applyFormSettings(props, typeOf(input), ctx);
  applyLanguage(props, ctx);
  localizeTexts(props, ctx);

  return props;
}

export interface FieldBindingContext {
  /** The component the field renders (a name or a component). */
  component: () => unknown;
  /** Registries of the library's own inputs, by name. */
  builtIns: Record<string, unknown>[];
  /** The form's own context: input, deepLevel, requestParams, uiAdapter, adapter, errorId. */
  formProps: Props;
  /** The ids of the field's error and help texts. */
  describedBy: string | undefined;
  /** The label the shell draws (a button without `text` shows it as its caption). */
  label: () => string;
}

/** The library's own input behind `resolved`, or null for a plugin component (any shape) or an unknown name. */
function builtInComponent(resolved: unknown, registries: Record<string, unknown>[]): unknown {
  let component: unknown = resolved;

  if (typeof resolved === 'string') {
    component = undefined;

    for (const registry of registries) {
      component = component || registry[resolved];
    }
  }

  component = toRaw(component);

  return component && registries.some(registry => Object.values(registry).includes(component)) ? component : null;
}

function builtInFieldBindings(input: any, component: unknown, bound: Props, ctx: FieldBindingContext): Props {
  // A lazy input's props are unknown until it loads: it gets every internal prop and drops the ones it does not declare.
  const lazy = isLazyComponent(component);

  for (const name of INTERNAL_PROPS) {
    const value = name in ctx.formProps ? ctx.formProps[name] : bound[name];

    if (lazy || declaresProp(component, name)) {
      bound[name] = value;
    } else {
      delete bound[name];
    }
  }

  // The form hands a multi_lang field the value of its current language: `multiLang` would switch on the control's
  // own language state, which works on a whole { en, uk } object. The shell's switch is the one per-field selector.
  delete bound.multiLang;

  if (typeOf(input) === 'button' && !bound.text) {
    bound.text = ctx.label();
  }

  if (ctx.describedBy) {
    bound['aria-describedby'] = ctx.describedBy;
  }

  return bound;
}

/** A `custom` field gets everything, plus its `label`, the schema `props` as props and the schema `events` as listeners. */
function customFieldBindings(input: any, bound: Props): Props {
  const schema = fieldSchema(input);
  const listeners: Props = {};

  for (const [name, handler] of Object.entries(schema.events || {})) {
    if (typeof handler === 'function') {
      listeners['on' + name.charAt(0).toUpperCase() + name.slice(1)] = handler;
    }
  }

  return Object.assign({ label: input.getLabel ? input.getLabel() : '' }, bound, schema.props || {}, listeners);
}

/** The props and listeners of a field component, from its completed props (see completeFieldProps). */
export function buildFieldBindings(input: any, props: Props, ctx: FieldBindingContext): Props {
  const bound = { ...props };
  // The plain attribute name: an input declaring `ariaDescribedby` binds it on its focusable control.
  const describedBy = ctx.describedBy ? { 'aria-describedby': ctx.describedBy } : {};

  if (typeOf(input) === 'custom') {
    return customFieldBindings(input, Object.assign(bound, ctx.formProps, describedBy));
  }

  const component = builtInComponent(ctx.component(), ctx.builtIns);

  if (!component) {
    return Object.assign(bound, ctx.formProps, describedBy);
  }

  return builtInFieldBindings(input, component, bound, ctx);
}

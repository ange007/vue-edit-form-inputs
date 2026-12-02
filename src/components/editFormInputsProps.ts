import type { PropType } from 'vue';
import type { AnyInputSchema } from '../types/input-types';

export const editFormInputsProps = {
  // value/modelValue accept any structure: the form data root or a single input's value (nested wrappers).
  value: { type: [Object, Array, String, Number, Boolean], default: () => ({}) },
  modelValue: { type: [Object, Array, String, Number, Boolean], default: null },
  schema: { type: Array as PropType<AnyInputSchema[]>, default: () => [] },
  options: { type: Object, default: () => ({}) },
  isMultiLang: { type: Boolean, default: false },
  isFlatten: { type: Boolean, default: undefined },
  langList: { type: Array, default: null },
  mainTag: { type: String, default: 'div' },
  deepLevel: { type: Number, default: 0 },
  requestParams: { type: Object, default: () => ({}) },
  /**
   * Server-side validation errors (e.g. a Laravel 422 body): `{ [fieldKey]: string[] }`, rendered under the
   * matching field like client errors. A field's server error clears on its next change. Kept separate from the
   * client errors so a re-validation does not wipe what the server reported.
   */
  errors: { type: Object, default: () => ({}) },
  /**
   * Form-level lock, propagated to every field, every structure (List add/remove/reorder,
   * SwitchSection's switch, CompactList) and every nested form. Each flag only adds a lock: when
   * it is false, a field's own schema `disabled`/`readonly` still applies. While any of the three
   * is on, user edits are dropped even from a control that ignores its prop.
   * `busy` (saving): locked like `disabled`, `aria-busy="true"` on the form, submit() refused.
   */
  disabled: { type: Boolean, default: false },
  readonly: { type: Boolean, default: false },
  busy: { type: Boolean, default: false },
  /**
   * Adapter that renders the fields. `null`: follow the adapter the plugin installed
   * (`vueEditFormInputsUIAdapter`); with no plugin either, the fields are native HTML.
   */
  uiAdapter: {
    type: [String, Object],
    default: null,
    validator: (value: any) => typeof value === 'string' || (typeof value === 'object' && value !== null)
  },
  httpGet: { type: Function, default: null },

  /**
   * Components by name for `custom` fields: `{ 'my-field': MyField }` and `{ type: 'custom', component: 'my-field' }`.
   * A `custom` field whose `component` is the component itself needs no entry here; nested forms inherit the map.
   */
  components: { type: Object, default: null },

  /**
   * Locale for UI strings and validation messages. Empty string = derive from currentLang.
   */
  locale: { type: String, default: '' },

  /**
   * Translation override map: { uk: { 'gradient.removeStop': '<label>', ... } }.
   * Merged on top of built-in defaults + plugin-shipped messages.
   */
  messages: { type: Object, default: () => ({}) },

  /**
   * Validation options for this form and the nested forms below it: `{ showErrors: 'touched' | 'always' }`.
   * Validation always runs (errors, isValid, fieldMeta.valid are always true to the data); this only
   * decides what is shown. 'touched' (default): a field's error waits for blur, validate()/submit()
   * or a server error. 'always': every error at once (an existing record opens with its problems).
   * Read when the form is created.
   */
  validation: { type: Object, default: null },

  /**
   * How `setErrors(error)` reads a server validation error: `(error) => { fieldPath: string[] } | null` (`null` = not a validation
   * error: nothing is shown), or an array of such functions (the first that answers wins). Default: Laravel. Built in and
   * exported: `laravelErrors`, `jsonApiErrors`, `problemDetailsErrors`, `issuesErrors`. A key no field renders is shown as a
   * form-level message. Read when the form is created.
   */
  errorAdapter: { type: [Function, Array], default: null },

  /**
   * Rules of this form by name, for rule strings (`rules: 'required|phone|multiple_of:5'`) and nested forms:
   * `{ phone: (value, params, ctx) => true | 'message' | Promise<true | 'message'> }`, or
   * `{ phone: { validate, message?, async? } }`. A string answer is the failure message; `ctx.formData` holds the form data.
   * They belong to this form (and the forms nested in it), not to the page. Read when the form is created.
   */
  rules: { type: Object, default: null },

  /**
   * The root form's data. Structures (Section, Tabs, Columns, List, ...) pass it to the forms they nest, so a
   * `visible` condition of a nested field may name a field outside its own slice (a field in a tab whose
   * visibility depends on a field outside the tabs). The nested form's own data wins for a key it has.
   */
  allFormData: { type: Object, default: null }
};

export const editFormInputsProps = {
  // value/modelValue accept any structure (form data root or single-input value
  // when used within plugin showcases / nested wrappers).
  value: { type: [Object, Array, String, Number, Boolean], default: () => ({}) },
  modelValue: { type: [Object, Array, String, Number, Boolean], default: null },
  schema: { type: Array, default: () => [] },
  options: { type: Object, default: () => ({}) },
  isMultiLang: { type: Boolean, default: false },
  isFlatten: { type: Boolean, default: undefined },
  langList: { type: Array, default: null },
  mainTag: { type: String, default: 'div' },
  deepLevel: { type: Number, default: 0 },
  requestParams: { type: Object, default: () => ({}) },
  validationObserver: { type: Object, default: null },
  /**
   * Adapter that renders the fields.
   *
   * `null` — "the owner has not chosen" — and then the component follows the
   * adapter that the plugin installed (`vueEditFormInputsUIAdapter`): an
   * application on Vue 3 with bootstrap-vue-next gets bootstrap-vue-next.
   *
   * The default used to be the hard-coded 'bootstrap-vue' — that is the
   * bootstrap-vue 2 LINE — in every application, on Vue 3 too. The BS2
   * adapters write `<b-form-…>` tags, and in an application on Vue 3 those tags
   * resolve to bootstrap-vue-next components (the names match) — but with the
   * OLD API: `checked` instead of `model-value`, `@input` instead of
   * `@update:model-value`. So the fields looked right but behaved wrong: a
   * checkbox group never toggled, a select never updated.
   */
  uiAdapter: {
    type: [String, Object],
    default: null,
    validator: (value: any) => typeof value === 'string' || (typeof value === 'object' && value !== null)
  },
  httpGet: { type: Function, default: null },

  /**
   * Locale for UI strings + validation messages. Empty string = derive from currentLang.
   * Consumer can override individual translations via `messages` prop.
   */
  locale: { type: String, default: '' },

  /**
   * Translation override map: { uk: { 'gradient.removeStop': '<label>', ... } }.
   * Merged on top of built-in defaults + plugin-shipped messages.
   */
  messages: { type: Object, default: () => ({}) }
};

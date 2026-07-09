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
  uiAdapter: {
    type: [String, Object],
    default: 'bootstrap-vue',
    validator: (value: any) => typeof value === 'string' || (typeof value === 'object' && value !== null)
  },
  httpGet: { type: Function, default: null },

  /**
   * Locale for UI strings + validation messages. Empty string = derive from currentLang.
   * Consumer can override individual translations via `messages` prop.
   */
  locale: { type: String, default: '' },

  /**
   * Translation override map: { uk: { 'gradient.removeStop': 'Видалити стоп', ... } }.
   * Merged on top of built-in defaults + plugin-shipped messages.
   */
  messages: { type: Object, default: () => ({}) }
};

import { reactive } from 'vue';
import { IFormStore, IBaseEditFormInput } from '../types/interfaces';
import { ValidationResult } from '../types';
import { cloneDeep, get, isEqual, merge, mergeWith, pick } from '../utils/object';

type Subscriber = (state: FormStoreState) => void;

export interface FormStoreState {
  data: Record<string, any>;
  inputs: IBaseEditFormInput[];
  isLoading: boolean;
  errors: Record<string, string[]>;
  isInitializing: boolean;
  isUpdatingData: boolean;
  isEmitting: boolean;
  isReadingInputs: boolean;
  deepLevel: number;
}

/**
 * What a field shows when the model holds nothing for it: the schema `value`, else the schema
 * `default` (`value` wins: it is what the control displayed before defaults reached the model).
 */
export function schemaDefaultOf(input: { getValue?: () => any; getDefault?: () => any } | null | undefined): any {
  if (!input) {
    return undefined;
  }

  const value = typeof input.getValue === 'function' ? input.getValue() : undefined;

  return value !== undefined ? value : typeof input.getDefault === 'function' ? input.getDefault() : undefined;
}

export class FormStore implements IFormStore {
  public state: FormStoreState;

  private initialData: Record<string, any>;

  private subscribers: Set<Subscriber> = new Set();

  constructor(initialData: Record<string, any> = {}, deepLevel = 0) {
    // Deep-copy on the way in (why: see _replaceData's doc comment).
    this.initialData = cloneDeep(initialData);

    const stateData = {
      data: cloneDeep(initialData),
      inputs: [],
      isLoading: false,
      errors: {},
      isInitializing: false,
      isUpdatingData: false,
      isEmitting: false,
      isReadingInputs: false,
      deepLevel
    };

    try {
      this.state = reactive(stateData) as FormStoreState;
      if (!this.state || typeof this.state !== 'object') {
        console.warn('[FormStore] reactive() returned invalid value, using plain object');
        this.state = stateData as FormStoreState;
      }
    } catch (error) {
      console.warn('[FormStore] reactive() failed, using plain object:', error);
      this.state = stateData as FormStoreState;
    }
  }

  setData(data: Record<string, any>): void {
    if (this.state.isUpdatingData) {
      return;
    }

    this.state.isUpdatingData = true;

    try {
      if (!isEqual(this.state.data, data)) {
        // Deep merge: preserve nested structures (e.g. multilang {en,uk,ru})
        // when only a partial update is provided.
        this.state.data = merge({}, this.state.data, data);

        this._notifySubscribers();
      }
    } finally {
      this.state.isUpdatingData = false;
    }
  }

  /**
   * Replace the whole data object: the given payload is exactly what the store holds
   * afterwards, so a key that is not in it disappears. Used where the caller hands over
   * a complete result (a reset payload, a copy with one key deleted) and a leftover key
   * would be a bug - unlike setData, which merges partial updates on purpose.
   *
   * The payload is deep-copied, the way `_.merge({}, ...)` in setData copies every nested
   * value: both callers build it with a shallow spread, so without the copy the store would
   * alias the caller's model object and each input's `getDefault()` object. A write into the
   * store would then mutate the parent's record and corrupt the defaults, and the next reset
   * would hand the corrupted value back as "the default".
   */
  private _replaceData(data: Record<string, any>): void {
    if (this.state.isUpdatingData) {
      return;
    }

    this.state.isUpdatingData = true;

    try {
      if (!isEqual(this.state.data, data)) {
        this.state.data = cloneDeep(data);

        this._notifySubscribers();
      }
    } finally {
      this.state.isUpdatingData = false;
    }
  }

  /**
   * Take the parent's model into the store without emitting onDataChange.
   * Used for syncing external updates (from parent component) without triggering callbacks.
   *
   * The incoming model is the source of truth for WHICH keys exist: a key the store holds
   * but the model lacks is dropped (or reset to the input's default when it has one). A
   * parent that switches from edit-record A to "add new" (model {} / {note: ''}) must not
   * keep A's values - the form would show them and re-emit them into the new record.
   * Only nested objects of a key that IS in the model are deep-merged with the previous
   * value (a partial update such as {title: {en: 'Hi'}} keeps title.uk / title.ru), and
   * only while the model is the same record (same `id`, or neither has one): a different
   * `id` means another record, whose nested objects must not inherit A's languages.
   *
   * `replace: true` skips the deep merge: the model is taken whole (a list row form, whose
   * nested objects must never carry over from the row it showed before).
   */
  mergeData(data: Record<string, any>, options: { replace?: boolean } = {}): void {
    if (this.state.isUpdatingData) {
      return;
    }

    this.state.isUpdatingData = true;

    try {
      if (!isEqual(this.state.data, data)) {
        const prev = this.state.data;
        const sameRecord = !options.replace && isEqual(prev.id, data.id);
        const kept = sameRecord ? pick(prev, Object.keys(data)) : {};
        // Overwrite arrays wholesale instead of _.merge's index-wise merge (which never
        // shrinks: merging ['a'] over ['a','b','c'] keeps all three), or a parent removing
        // a tag / list row would see it reappear on the next external sync.
        const next = mergeWith({}, kept, data, (_objValue, srcValue) =>
          Array.isArray(srcValue) ? srcValue : undefined
        );

        // Keys dropped from the model fall back to their input default, if any.
        for (const key of Object.keys(prev)) {
          if (!(key in data)) {
            const def = schemaDefaultOf(this.state.inputs.find(input => input.getKey() === key));

            if (def !== undefined) {
              next[key] = cloneDeep(def);
            }
          }
        }

        this.state.data = next;

        this._notifySubscribers();
      }
    } finally {
      this.state.isUpdatingData = false;
    }
  }

  updateData(key: string, value: any): void {
    if (this.state.isUpdatingData) {
      return;
    }

    this.state.isUpdatingData = true;

    try {
      if (!isEqual(this.state.data[key], value)) {
        // Per-key mutation: state.data itself keeps its reference.
        this.state.data[key] = value;

        this._notifySubscribers();
      }
    } finally {
      this.state.isUpdatingData = false;
    }
  }

  setInputs(inputs: IBaseEditFormInput[]): void {
    if (!isEqual(this.state.inputs, inputs)) {
      this.state.inputs = [...inputs];
    }
  }

  setLoading(loading: boolean): void {
    if (this.state.isLoading !== loading) {
      this.state.isLoading = loading;
    }
  }

  setErrors(errors: Record<string, string[]>): void {
    if (!isEqual(this.state.errors, errors)) {
      this.state.errors = { ...errors };
    }
  }

  /** Set (or, with no messages, drop) the client errors of ONE field; the others stay. */
  setFieldErrors(key: string, errors: string[]): void {
    const current = this.state.errors[key];
    const same = errors.length === 0 ? current === undefined : isEqual(current, errors);

    if (same) {
      return;
    }

    const next = { ...this.state.errors };

    if (errors.length === 0) {
      delete next[key];
    } else {
      next[key] = [...errors];
    }

    this.state.errors = next;
  }

  setInitializing(initializing: boolean): void {
    if (this.state.isInitializing !== initializing) {
      this.state.isInitializing = initializing;
    }
  }

  setEmitting(emitting: boolean): void {
    if (this.state.isEmitting !== emitting) {
      this.state.isEmitting = emitting;
    }
  }

  setReadingInputs(reading: boolean): void {
    if (this.state.isReadingInputs !== reading) {
      this.state.isReadingInputs = reading;
    }
  }

  /**
   * Return the live reactive data object. Identity is stable across reads:
   * per-key writes (updateData) mutate it in place, while full-payload writes
   * (setData/mergeData/resetForm/removeDataKey) replace the reference.
   * Do not mutate the result: the payloads a form emits (update:modelValue /
   * update:data / update:value / input) are this same object, not a copy, so a
   * host that mutates a received payload in place mutates the store (and the
   * live form) as a side effect.
   */
  getData(): Record<string, any> {
    return this.state.data;
  }

  getInputs(): IBaseEditFormInput[] {
    return [...this.state.inputs];
  }

  isLoading(): boolean {
    return this.state.isLoading;
  }

  getErrors(): Record<string, string[]> {
    return { ...this.state.errors };
  }

  getDeepLevel(): number {
    return this.state.deepLevel;
  }

  isInitializing(): boolean {
    return this.state.isInitializing;
  }

  isUpdatingData(): boolean {
    return this.state.isUpdatingData;
  }

  isEmitting(): boolean {
    return this.state.isEmitting;
  }

  isReadingInputs(): boolean {
    return this.state.isReadingInputs;
  }

  async validateForm(): Promise<{ valid: boolean; errors: Record<string, string[]> }> {
    return await this._validateForm();
  }

  private async _validateForm(): Promise<{ valid: boolean; errors: Record<string, string[]> }> {
    const errors: Record<string, string[]> = {};
    let valid = true;

    for (const input of this.state.inputs) {
      const key = input.getKey();
      const value = this.state.data[key];

      try {
        const result = input.validate(value);

        if (!result.valid) {
          errors[key] = result.errors;
          valid = false;
        }
      } catch (error) {
        console.error(`[FormStore] Validation error for ${key}:`, error);
        errors[key] = ['Validation error'];
        valid = false;
      }
    }

    this.setErrors(errors);

    return { valid, errors };
  }

  /**
   * The reset baseline: a deep copy of what resetForm() restores and what a
   * field's `dirty` flag is measured against. A copy, so a caller cannot reach
   * into the baseline and change it through a nested object.
   */
  getInitialData(): Record<string, any> {
    return cloneDeep(this.initialData);
  }

  /**
   * Replace the reset baseline (deep-copied). The constructor takes it once;
   * the form-state API re-bases it when the parent loads another record into a
   * pristine form, after a reset(snapshot) and after a reset to defaults.
   */
  setInitialData(data: Record<string, any>): void {
    this.initialData = cloneDeep(data && typeof data === 'object' ? data : {});
  }

  resetForm(): void {
    let resetData: Record<string, any> = {};

    if (Object.keys(this.initialData).length > 0) {
      // Deep copy: a nested object of the baseline must never become the live
      // value a field then mutates (the next reset would restore the mutation).
      resetData = cloneDeep(this.initialData);
    } else {
      for (const input of this.state.inputs) {
        const key = input.getKey();
        const defaultValue = schemaDefaultOf(input);

        if (defaultValue !== undefined) {
          resetData[key] = cloneDeep(defaultValue);
        }
      }
    }

    // Replace, not merge: a key the user added must not survive the reset.
    this._replaceData(resetData);
    this.setErrors({});
    this.setLoading(false);
  }

  reset(): void {
    this.resetForm();
  }

  hasErrors(): boolean {
    return Object.keys(this.state.errors).length > 0;
  }

  getErrorsForInput(key: string): string[] {
    return this.state.errors[key] || [];
  }

  clearErrors(key?: string): void {
    if (key) {
      this.clearErrorsForInput(key);
    } else {
      this.setErrors({});
    }
  }

  clearErrorsForInput(key: string): void {
    const errors = { ...this.state.errors };

    delete errors[key];
    this.setErrors(errors);
  }

  /**
   * Notifications fire on data writes only: setData/mergeData/updateData/resetForm/
   * removeDataKey (the last two through _replaceData). Non-data state changes
   * (setErrors, setInputs, setLoading, setInitializing, setEmitting, setReadingInputs)
   * do NOT notify — do not build callers that assume full-state notification.
   */
  subscribe(callback: Subscriber): () => void {
    this.subscribers.add(callback);

    return () => {
      this.subscribers.delete(callback);
    };
  }

  unsubscribe(callback: Subscriber): void {
    this.subscribers.delete(callback);
  }

  private _notifySubscribers(): void {
    for (const subscriber of this.subscribers) {
      try {
        subscriber(this.state);
      } catch (error) {
        console.error('[FormStore] Error in subscriber:', error);
      }
    }
  }

  getDataByKey(key: string, defaultValue?: any): any {
    // Supports dotted notation (e.g., 'user.profile.name')
    return get(this.state.data, key, defaultValue);
  }

  getDataValue(key: string, defaultValue?: any): any {
    return this.getDataByKey(key, defaultValue);
  }

  removeDataKey(key: string): void {
    const newData = { ...this.state.data };

    delete newData[key];
    // Replace, not merge: merging the copy back would bring the deleted key with it.
    this._replaceData(newData);
  }

  findInput(key: string): IBaseEditFormInput | undefined {
    return this.state.inputs.find(input => input.getKey() === key);
  }

  addInput(input: IBaseEditFormInput): void {
    const inputs = [...this.state.inputs, input];

    this.setInputs(inputs);
  }

  removeInput(key: string): void {
    const inputs = this.state.inputs.filter(input => input.getKey() !== key);

    this.setInputs(inputs);
  }

  getState(): FormStoreState {
    return { ...this.state };
  }

  logState(): void {
    console.log('[FormStore] Current state:', {
      data: this.state.data,
      inputsCount: this.state.inputs.length,
      isLoading: this.state.isLoading,
      errorsCount: Object.keys(this.state.errors).length,
      flags: {
        isInitializing: this.state.isInitializing,
        isUpdatingData: this.state.isUpdatingData,
        isEmitting: this.state.isEmitting,
        isReadingInputs: this.state.isReadingInputs
      },
      deepLevel: this.state.deepLevel
    });
  }

  destroy(): void {
    this.subscribers.clear();
  }
}

export function createFormStore(initialData: Record<string, any> = {}, deepLevel = 0): FormStore {
  return new FormStore(initialData, deepLevel);
}

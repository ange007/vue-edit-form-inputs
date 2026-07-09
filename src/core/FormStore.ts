import { reactive, ref, computed, watch } from 'vue-demi';
import { IFormStore, IBaseEditFormInput } from '../types/interfaces';
import { ValidationResult } from '../types';
import _ from 'lodash';

// Subscriber type
type Subscriber = (state: FormStoreState) => void

// Store state interface
export interface FormStoreState {
  data: Record<string, any>
  inputs: IBaseEditFormInput[]
  isLoading: boolean
  errors: Record<string, string[]>
  isInitializing: boolean
  isUpdatingData: boolean
  isEmitting: boolean
  isReadingInputs: boolean
  deepLevel: number
}

// Centralized form state manager
export class FormStore implements IFormStore {
  public state: FormStoreState

  // Initial data (used for reset)
  private initialData: Record<string, any>

  private subscribers: Set<Subscriber> = new Set()

  // Debounced functions
  private debouncedValidate: _.DebouncedFunc<() => void>
  private debouncedUpdate: _.DebouncedFunc<() => void>

  constructor(initialData: Record<string, any> = {}, deepLevel = 0) {
    this.initialData = { ...initialData };

    const stateData = {
      data: { ...initialData },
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

    this.debouncedValidate = _.debounce(this._validateForm.bind(this), 300);
    this.debouncedUpdate = _.debounce(this._notifySubscribers.bind(this), 100);

    // Watch state changes and notify subscribers
    watch(
      () => this.state,
      () => {
        this.debouncedUpdate();
      },
      { deep: true }
    );

  }

  // State mutations
  setData(data: Record<string, any>): void {
    if (this.state.isUpdatingData) {
      return;
    }

    this.state.isUpdatingData = true;

    try {
      if (!_.isEqual(this.state.data, data)) {
        // Deep merge: preserve nested structures (e.g. multilang {en,uk,ru})
        // when only a partial update is provided.
        this.state.data = _.merge({}, this.state.data, data);
      }
    } finally {
      this.state.isUpdatingData = false;
    }
  }

  /**
   * Merge data without emitting onDataChange.
   * Used for syncing external updates (from parent component) without triggering callbacks.
   */
  mergeData(data: Record<string, any>): void {
    if (this.state.isUpdatingData) {
      return;
    }

    this.state.isUpdatingData = true;

    try {
      // Deep merge, but OVERWRITE arrays wholesale instead of _.merge's index-wise
      // merge (which never shrinks: merging ['a'] over ['a','b','c'] keeps all three).
      // Without this, a parent removing a tag / list row would have it reappear on
      // the next external sync. Non-array branches still deep-merge (preserves nested
      // multilang objects {en,uk,ru} on partial updates).
      if (!_.isEqual(this.state.data, data)) {
        this.state.data = _.mergeWith({}, this.state.data, data, (_objValue, srcValue) =>
          Array.isArray(srcValue) ? srcValue : undefined
        );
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
      if (!_.isEqual(this.state.data[key], value)) {
        this.state.data[key] = value;
      }
    } finally {
      this.state.isUpdatingData = false;
    }
  }

  setInputs(inputs: IBaseEditFormInput[]): void {
    if (!_.isEqual(this.state.inputs, inputs)) {
      this.state.inputs = [...inputs];
    }
  }

  setLoading(loading: boolean): void {
    if (this.state.isLoading !== loading) {
      this.state.isLoading = loading;
    }
  }

  setErrors(errors: Record<string, string[]>): void {
    if (!_.isEqual(this.state.errors, errors)) {
      this.state.errors = { ...errors };
    }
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

  // Getters
  getData(): Record<string, any> {
    return { ...this.state.data };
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

  // State checks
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

  // Actions
  async validateForm(): Promise<{ valid: boolean; errors: Record<string, string[]> }> {
    return await this._validateForm();
  }

  private async _validateForm(): Promise<{ valid: boolean; errors: Record<string, string[]> }> {

    const errors: Record<string, string[]> = {};
    let valid = true;

    // Validate each input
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

  resetForm(): void {

    // Restore initial data or input default values
    let resetData: Record<string, any> = {};

    if (Object.keys(this.initialData).length > 0) {
      resetData = { ...this.initialData };
    } else {
      // Fall back to input default values
      for (const input of this.state.inputs) {
        const key = input.getKey();
        const defaultValue = input.getDefault();

        if (defaultValue !== undefined) {
          resetData[key] = defaultValue;
        }
      }
    }

    this.setData(resetData);
    this.setErrors({});
    this.setLoading(false);
  }

  reset(): void {
    this.resetForm();
  }

  // Utility methods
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

  // Subscription system
  subscribe(callback: Subscriber): () => void {
    this.subscribers.add(callback);

    // Return unsubscribe function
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

  // Data access methods
  getDataByKey(key: string, defaultValue?: any): any {
    // Supports dotted notation (e.g., 'user.profile.name')
    return _.get(this.state.data, key, defaultValue);
  }

  /**
   * Get a value from data by key (alias for getDataByKey)
   */
  getDataValue(key: string, defaultValue?: any): any {
    return this.getDataByKey(key, defaultValue);
  }

  /**
   * Remove a key from data
   */
  removeDataKey(key: string): void {
    const newData = { ...this.state.data };

    delete newData[key];
    this.setData(newData);
  }

  // Input management methods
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

  // Debug methods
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

  // Cleanup
  destroy(): void {
    this.subscribers.clear();

    // Cancel debounced functions
    this.debouncedValidate.cancel();
    this.debouncedUpdate.cancel();
  }
}

// Factory function for creating new FormStore instances
export function createFormStore(initialData: Record<string, any> = {}, deepLevel = 0): FormStore {
  return new FormStore(initialData, deepLevel);
}

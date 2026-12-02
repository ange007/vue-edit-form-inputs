import { inject, provide, computed, type ComputedRef } from 'vue';
import type { UIAdapter } from '../adapters/base/UIAdapter';
import { createAdapter } from '../adapters';

const UI_ADAPTER_KEY = Symbol('uiAdapter');

export interface UIAdapterContext {
  adapter: UIAdapter;
  getComponent: (type: string) => any;
  wrapFormGroup: UIAdapter['wrapFormGroup'];
}

/**
 * @deprecated Nothing in the library injects this context: `install()` provides the adapter under
 * another key, so `useUIAdapter()` always falls back to native. Import the adapter entry of your UI
 * framework (`vue-edit-form-inputs/adapters/bootstrap-vue3`, ...) instead.
 */
export function provideUIAdapter(adapterOrName: UIAdapter | string): UIAdapterContext {
  const adapter = typeof adapterOrName === 'string' ? createAdapter(adapterOrName) : adapterOrName;

  const context: UIAdapterContext = {
    adapter,
    getComponent: (type: string) => {
      return adapter.components[type] || null;
    },
    wrapFormGroup: adapter.wrapFormGroup
  };

  provide(UI_ADAPTER_KEY, context);

  return context;
}

/**
 * @deprecated Always resolves the native fallback unless `provideUIAdapter()` was called by the host
 * (the library's `install()` provides a different key). Use the adapter entries
 * (`vue-edit-form-inputs/adapters/bootstrap-vue3`, ...) instead.
 */
export function useUIAdapter(): UIAdapterContext {
  const context = inject<UIAdapterContext>(UI_ADAPTER_KEY);

  if (!context) {
    console.warn('[useUIAdapter] No adapter provided, using native fallback');
    const fallbackAdapter = createAdapter('native');

    return {
      adapter: fallbackAdapter,
      getComponent: (type: string) => fallbackAdapter.components[type] || null,
      wrapFormGroup: fallbackAdapter.wrapFormGroup
    };
  }

  return context;
}

/**
 * @deprecated See `useUIAdapter`; use the adapter entries instead.
 */
export function useAdapterComponent(type: string): ComputedRef<any> {
  const { getComponent } = useUIAdapter();

  return computed(() => getComponent(type));
}

/**
 * @deprecated See `useUIAdapter`; use the adapter entries instead.
 */
export function useAdapterClasses(): {
  formGroupClass: ComputedRef<string>;
  inputClass: ComputedRef<string>;
  labelClass: ComputedRef<string>;
  errorClass: ComputedRef<string>;
} {
  const { adapter } = useUIAdapter();

  const formGroupClass = computed(() => {
    switch (adapter.name) {
      case 'bootstrap-vue3-shim':
        return 'mb-3';
      case 'tailwind3':
        return 'mb-4';
      default:
        return 'form-group';
    }
  });

  const inputClass = computed(() => {
    switch (adapter.name) {
      case 'bootstrap-vue3-shim':
        return 'form-control';
      case 'tailwind3':
        return 'block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500';
      default:
        return '';
    }
  });

  const labelClass = computed(() => {
    switch (adapter.name) {
      case 'bootstrap-vue3-shim':
        return 'form-label';
      case 'tailwind3':
        return 'block text-sm font-medium text-gray-700';
      default:
        return '';
    }
  });

  const errorClass = computed(() => {
    switch (adapter.name) {
      case 'bootstrap-vue3-shim':
        return 'invalid-feedback d-block';
      case 'tailwind3':
        return 'mt-1 text-sm text-red-600';
      default:
        return 'error-message';
    }
  });

  return { formGroupClass, inputClass, labelClass, errorClass };
}

export default useUIAdapter;

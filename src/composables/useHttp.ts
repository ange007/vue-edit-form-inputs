import { ref, inject, type Ref } from 'vue';
import type { HttpPostFn } from '../utils/upload';
import { EFI_INSTALL_OPTIONS_KEY, EFI_INSTALL_HTTP_GET_KEY } from './injectionKeys';

export function useHttp(): {
  loading: Ref<boolean>;
  error: Ref<Error | null>;
  get: <T = unknown>(url: string, params?: Record<string, unknown>) => Promise<T>;
  post: <T = unknown>(url: string, data?: unknown) => Promise<T>;
} {
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const injectedGet = inject<((url: string, params: Record<string, any>) => Promise<any>) | null>(
    EFI_INSTALL_HTTP_GET_KEY,
    null
  );

  // The host's POST client (install option httpPost): auth tokens, interceptors.
  const installOptions = inject<{ httpPost?: HttpPostFn | null } | null>(EFI_INSTALL_OPTIONS_KEY, null);

  async function get<T = unknown>(url: string, params?: Record<string, unknown>): Promise<T> {
    loading.value = true;
    error.value = null;

    try {
      if (injectedGet) {
        const data = await injectedGet(url, params || {});

        return data as T;
      }

      const queryString = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '';

      const response = await fetch(url + queryString, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        },
        credentials: 'same-origin'
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      return data as T;
    } catch (e) {
      error.value = e as Error;
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function post<T = unknown>(url: string, data?: unknown): Promise<T> {
    loading.value = true;
    error.value = null;

    try {
      if (typeof installOptions?.httpPost === 'function') {
        const result = await installOptions.httpPost(url, data, {
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' }
        });

        return result as T;
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        },
        credentials: 'same-origin',
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      return result as T;
    } catch (e) {
      error.value = e as Error;
      throw e;
    } finally {
      loading.value = false;
    }
  }

  return {
    loading,
    error,
    get,
    post
  };
}

export function debounce<T extends (...args: unknown[]) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return function (this: unknown, ...args: Parameters<T>) {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

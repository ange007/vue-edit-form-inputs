/**
 * Creates a ValidationRule that checks a value against a backend endpoint: debounce, in-memory cache
 * (TTL + LRU) and graceful failure handling.
 *
 * Usage:
 *   import { createRemoteRule, ValidationEngine } from 'vue-edit-form-inputs'
 *
 *   const validationEngine = new ValidationEngine()   // or the engine the form already uses
 *   validationEngine.registerRule(...createRemoteRule({
 *     name: 'unique_email',
 *     endpoint: '/api/users/check-email',
 *     message: 'Email is already registered'
 *   }))
 *
 *   // Schema: { key: 'email', validation: [{ name: 'unique_email' }] }
 */

export interface RemoteRuleOptions {
  /** Rule name (used for ValidationEngine.registerRule). */
  name: string;
  /** Backend URL or function returning URL based on value. */
  endpoint: string | ((value: any) => string);
  /** HTTP method. Default 'POST'. */
  method?: 'GET' | 'POST' | 'PUT';
  /** Debounce window for rapid value changes. Default 500ms. */
  debounceMs?: number;
  /** Cache time-to-live for previously seen values. Default 5000ms. */
  cacheTtl?: number;
  /** Custom request headers. */
  headers?: Record<string, string>;
  /** Build request body from value. Default: { value }. */
  payload?: (value: any) => any;
  /** Interpret response as valid/invalid. Default: response.valid === true. */
  validate?: (response: any) => boolean;
  /** Error message if invalid. Default: 'Value is not valid'. */
  message?: string;
  /** Custom fetch implementation (for testing). Default: globalThis.fetch. */
  fetchImpl?: typeof fetch;
}

interface CacheEntry {
  result: boolean;
  timestamp: number;
}

const MAX_CACHE_SIZE = 100;

/** Returns `[name, validator, message, options]` ready for `ValidationEngine.registerRule(...)`. */
export function createRemoteRule(
  opts: RemoteRuleOptions
): [string, (value: any) => Promise<boolean>, string, { async: true }] {
  const {
    name,
    endpoint,
    method = 'POST',
    debounceMs = 500,
    cacheTtl = 5000,
    headers = {},
    payload = (v: any) => ({ value: v }),
    validate = (r: any) => r?.valid === true,
    message = 'Value is not valid',
    fetchImpl
  } = opts;

  const cache = new Map<string, CacheEntry>();
  let pendingTimer: ReturnType<typeof setTimeout> | null = null;
  let pendingPromise: Promise<boolean> | null = null;
  let pendingResolve: ((v: boolean) => void) | null = null;
  let lastValue: any = undefined;

  const getFetch = (): typeof fetch => {
    if (fetchImpl) {
      return fetchImpl;
    }

    if (typeof globalThis !== 'undefined' && typeof globalThis.fetch === 'function') {
      return globalThis.fetch;
    }

    throw new Error('[remoteValidation] No fetch available; provide fetchImpl in options');
  };

  const evictExpired = () => {
    const now = Date.now();

    for (const [k, v] of cache) {
      if (now - v.timestamp > cacheTtl) {
        cache.delete(k);
      }
    }

    // Simple LRU: drop oldest entries past max size
    while (cache.size > MAX_CACHE_SIZE) {
      const oldestKey = cache.keys().next().value;

      if (oldestKey === undefined) {
        break;
      }

      cache.delete(oldestKey);
    }
  };

  const performRequest = async (value: any): Promise<boolean> => {
    const url = typeof endpoint === 'function' ? endpoint(value) : endpoint;

    try {
      const response = await getFetch()(url, {
        method,
        headers: { 'Content-Type': 'application/json', ...headers },
        body: method === 'GET' ? undefined : JSON.stringify(payload(value))
      });

      if (!response.ok) {
        return false;
      }

      const data = await response.json();

      return validate(data);
    } catch (err) {
      if (typeof console !== 'undefined') {
        console.warn(`[remoteValidation:${name}] request failed:`, err);
      }

      return false;
    }
  };

  const validator = async (value: any): Promise<boolean> => {
    // Empty values pass — combine with `required` rule for non-empty enforcement
    if (value === null || value === undefined || value === '') {
      return true;
    }

    const cacheKey = JSON.stringify(value);

    evictExpired();

    const cached = cache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < cacheTtl) {
      return cached.result;
    }

    // Debounce: each call replaces pending timer
    if (pendingTimer) {
      clearTimeout(pendingTimer);
    }

    if (!pendingPromise) {
      pendingPromise = new Promise<boolean>(resolve => {
        pendingResolve = resolve;
      });
    }

    lastValue = value;

    pendingTimer = setTimeout(async () => {
      const valueAtFire = lastValue;
      const result = await performRequest(valueAtFire);

      cache.set(JSON.stringify(valueAtFire), { result, timestamp: Date.now() });
      const resolve = pendingResolve;

      pendingPromise = null;
      pendingResolve = null;
      pendingTimer = null;
      resolve?.(result);
    }, debounceMs);

    return pendingPromise;
  };

  return [name, validator, message, { async: true }];
}

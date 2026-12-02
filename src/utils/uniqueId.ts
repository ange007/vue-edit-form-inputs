import * as Vue from 'vue';

/**
 * An id that is unique per component instance and the same on the server and in the browser.
 *
 * `Math.random()`/`Date.now()` ids differ between the server render and the hydrating client (a
 * hydration mismatch) and say nothing about where the element is. Inside a component this takes
 * Vue's own `useId()` (3.5+: derived from the position in the app tree, so it is stable across
 * SSR and unique per instance, a List row included); older Vue falls back to the component's
 * `uid`; outside any component, to a module counter (deterministic within one run).
 *
 * Several Vue apps on one page share no counter: give each `app.config.idPrefix`.
 */
let fallbackCounter = 0;

const sanitize = (id: string): string => id.replace(/[^A-Za-z0-9_-]/g, '-');

export function instanceId(prefix = 'efi'): string {
  const useId = (Vue as any).useId as undefined | (() => string);

  if (typeof useId === 'function' && Vue.getCurrentInstance()) {
    const id = useId();

    if (id) {
      return `${prefix}-${sanitize(id)}`;
    }
  }

  const instance: any = Vue.getCurrentInstance();
  const uid = instance && (instance.uid !== undefined ? instance.uid : instance.proxy && instance.proxy._uid);

  if (uid !== undefined && uid !== null) {
    return `${prefix}-${uid}`;
  }

  fallbackCounter += 1;

  return `${prefix}-${fallbackCounter}`;
}

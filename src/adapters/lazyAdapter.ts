import { camelize, defineAsyncComponent, h, markRaw } from 'vue';
import { declaresProp } from '../utils/declaresProp';

/**
 * Names an input hands to its adapter component for the adapter's convenience (`options`, `no-options-text`,
 * `current-language`, `adapter`) or that are the form's own bookkeeping (`error-id`, `field-key`, `input`,
 * `ui-adapter`, `request-params`, `deep-level`, `rules`). An adapter component that does not declare one
 * would pass it on to the framework control, which renders it as an HTML attribute on its root
 * (`options="[object Object]"`, `adapter="vuetify3"`).
 */
const ADAPTER_ONLY = new Set([
  'options',
  'noOptionsText',
  'currentLanguage',
  'adapter',
  'errorId',
  'fieldKey',
  'input',
  'uiAdapter',
  'requestParams',
  'deepLevel',
  'rules'
]);

// One cache per name set: the same component filtered by two sets is two different wrappers.
// eslint-disable-next-line @typescript-eslint/ban-types -- any component object can be a WeakMap key
const wrappers = new Map<ReadonlySet<string>, WeakMap<object, object>>();

/**
 * Wraps a component so that the attrs in `names` (ADAPTER_ONLY for an adapter component) it does not declare as props never reach it.
 * Everything else (`class`, `style`, `id`, `name`, `aria-*`, `data-*`, `disabled`, listeners, slots, ...)
 * passes unchanged. The one place where this is done for every adapter of every input.
 * `named: false` leaves the wrapper without the component's name, so a lookup by name (devtools, a test's `findComponent`)
 * finds the component itself and not this functional wrapper.
 */
// eslint-disable-next-line @typescript-eslint/ban-types -- a component definition need not have an index signature
export function withoutLeakedAttrs<T extends object>(
  component: T,
  names: ReadonlySet<string> = ADAPTER_ONLY,
  named = true
): T {
  let wrapped = wrappers.get(names);

  if (!wrapped) {
    wrapped = new WeakMap();
    wrappers.set(names, wrapped);
  }

  const known = wrapped.get(component);

  if (known) {
    return known as T;
  }

  const wrapper: any = (_props: any, { attrs, slots }: any) => {
    const passed: Record<string, unknown> = {};

    for (const key of Object.keys(attrs)) {
      if (names.has(camelize(key)) && !declaresProp(component, camelize(key))) {
        continue;
      }

      passed[key] = attrs[key];
    }

    return h(component as any, passed, slots);
  };

  wrapper.inheritAttrs = false;
  wrapper.displayName = named ? (component as any).name || (component as any).__name : 'LazyInput';
  wrapped.set(component, markRaw(wrapper));

  return wrapper;
}

/** A lazily loaded adapter component (`import()` of a .vue file) that never leaks the adapter-only attrs. */
export const lazyAdapter = (load: () => Promise<unknown>) =>
  defineAsyncComponent(
    () =>
      load().then((module: any) => {
        const component = module && module.default ? module.default : module;

        return withoutLeakedAttrs(component);
      }) as any
  );

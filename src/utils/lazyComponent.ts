import { defineAsyncComponent, type Component } from 'vue';
import { withoutLeakedAttrs } from '../adapters/lazyAdapter';

// eslint-disable-next-line @typescript-eslint/ban-types -- any component object can be a WeakSet member
const lazyComponents = new WeakSet<object>();

/**
 * A component loaded on first use (`import()` of its .vue file), drawn exactly like the component itself: the
 * vnode props reach it untouched (`inheritAttrs: false` keeps the async wrapper from merging them a second time).
 * The module may arrive as `{ default }` or bare, depending on the server loader. `strip` names attrs the loaded
 * component gets only when it declares them as props, because its props are unknown until it has loaded.
 */
export function lazyComponent(load: () => Promise<unknown>, strip?: ReadonlySet<string>): Component {
  const component: any = defineAsyncComponent(() =>
    load().then((module: any) => {
      const loaded = module && module.default ? module.default : module;

      return strip ? withoutLeakedAttrs(loaded, strip, false) : loaded;
    })
  );

  component.inheritAttrs = false;
  lazyComponents.add(component);

  return component;
}

export function isLazyComponent(component: unknown): boolean {
  return !!component && typeof component === 'object' && lazyComponents.has(component);
}

/**
 * Starts loading a lazy component without drawing it; resolves once it is loaded. A failed load resolves too:
 * the render reports it, the caller only waits. Anything that is not an async wrapper resolves at once.
 */
export function preloadComponent(component: unknown): Promise<void> {
  const load = component && typeof component === 'object' ? (component as any).__asyncLoader : null;

  if (typeof load !== 'function') {
    return Promise.resolve();
  }

  return Promise.resolve(load()).then(
    () => undefined,
    () => undefined
  );
}

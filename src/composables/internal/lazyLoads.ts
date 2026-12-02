import { nextTick } from 'vue';
import { preloadComponent } from '../../utils/lazyComponent';
import { collectSchemaTypes } from '../../utils/schemaTypes';

export interface LazyLoadsDeps {
  /** The components a field type draws (lazy wrappers, plain components, or nothing). */
  componentsOf: (type: string) => unknown[];
  /** Nested forms registered with this form so far: the wait ends once this stops growing. */
  childCount: () => number;
}

// A loaded structure registers its nested forms on the render after the load; a structure inside it may need one more.
const MAX_ROUNDS = 5;

/** Starts the lazy components a schema uses as soon as it is known, and lets validation wait for them. */
export function createLazyLoads({ componentsOf, childCount }: LazyLoadsDeps) {
  const requested = new Set<unknown>();
  let pending: Promise<void>[] = [];
  let settling: Promise<void> | null = null;

  const start = (schema: unknown): void => {
    for (const type of collectSchemaTypes(schema)) {
      for (const component of componentsOf(type)) {
        if (component && !requested.has(component)) {
          requested.add(component);
          pending.push(preloadComponent(component));
        }
      }
    }
  };

  const run = async (): Promise<void> => {
    for (let round = 0; round < MAX_ROUNDS; round++) {
      const loads = pending;
      const before = childCount();

      pending = [];
      await Promise.all(loads);
      await nextTick();
      await nextTick();

      if (pending.length === 0 && childCount() === before) {
        return;
      }
    }
  };

  /** Resolves once every started load is done and the nested forms they bring have registered; at once when nothing is pending. */
  const settled = (): Promise<void> => {
    if (pending.length === 0 && !settling) {
      return Promise.resolve();
    }

    if (!settling) {
      settling = run().finally(() => {
        settling = null;
      });
    }

    return settling;
  };

  return { start, settled };
}

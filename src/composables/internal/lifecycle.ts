import { onMounted, onUnmounted, watch, type Ref } from 'vue';
import type { TBaseFormInputSchema } from '../../types/interfaces';

export interface LifecycleDeps {
  currentSchema: Ref<TBaseFormInputSchema[]>;
  externalErrors: Ref<Record<string, string[]>>;
  inputLanguages: Ref<Record<string, string>>;
  /** Does a field choose its own language here? (false in a multilingual form) */
  isOrdinaryLangForm: () => boolean;
  initializeSchema: () => void;
  updateSchema: (schema: TBaseFormInputSchema[]) => unknown;
  forwardErrorsToChildren: () => void;
  /** Everything that must stop with the form, in this order. */
  teardown: Array<() => void>;
  handleError: (error: Error, context: string) => void;
}

/** Owns the mount/unmount hooks, the watchers the form keeps while it lives, and `destroy()` that stops them. */
export function createLifecycle(deps: LifecycleDeps) {
  const { currentSchema, externalErrors, inputLanguages, isOrdinaryLangForm, teardown, handleError } = deps;
  const watchStops: Array<() => void> = [];

  const destroy = () => {
    try {
      while (watchStops.length) {
        const stop = watchStops.pop();

        try {
          stop && stop();
        } catch {
          /* ignore */
        }
      }

      for (const step of teardown) {
        step();
      }
    } catch (error) {
      handleError(error as Error, 'destroy');
    }
  };

  onMounted(() => {
    deps.initializeSchema();
  });
  onUnmounted(() => {
    destroy();
  });

  watchStops.push(
    watch(
      () => currentSchema.value,
      newSchema => {
        if (newSchema && newSchema.length > 0) {
          deps.updateSchema(newSchema as TBaseFormInputSchema[]);
        }
      },
      { deep: true }
    )
  );

  // Server errors reach the nested forms (structures) that render those fields.
  watchStops.push(
    watch(
      () => externalErrors.value,
      () => deps.forwardErrorsToChildren()
    )
  );

  // The form becoming multilingual (or a section's) ends every per-field choice, so a form that turns ordinary again starts every field on its first language.
  watchStops.push(
    watch(isOrdinaryLangForm, ordinary => {
      if (!ordinary && Object.keys(inputLanguages.value).length > 0) {
        inputLanguages.value = {};
      }
    })
  );

  return { destroy };
}

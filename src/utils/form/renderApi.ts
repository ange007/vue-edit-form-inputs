import type { PluginRegistry } from '../../core/PluginRegistry';
import type { FormStateController } from '../../composables/internal/formStateController';
import type { FormContexts } from './contexts';
import { isStructureInput, getRenderedComponent, getAdapterName, getInputKey } from './inputRendering';
import { getLockedInputProps } from './inputProps';
import { getInputData } from './inputValue';
import { isVisible } from './inputVisibility';
import { resolveFieldFlag } from './inputConditions';

export interface RenderApiDeps {
  mergedOptions: any;
  scopedRegistry: PluginRegistry;
  formState: FormStateController;
  contexts: FormContexts;
}

/** What the template asks of every field while rendering: component, key, props, value, visibility, required. */
export function createRenderApi({ mergedOptions, scopedRegistry, formState, contexts }: RenderApiDeps) {
  const { propsCtx, valueCtx, visibilityCtx } = contexts;

  return {
    isStructureInput,
    getRenderedComponent: (input: any) => getRenderedComponent(input, scopedRegistry),
    getAdapterName: () => getAdapterName(mergedOptions.ui?.adapter),
    getInputKey: (input: any, index: number, withId?: boolean) =>
      getInputKey(input, index, withId, mergedOptions.getFormUid ? mergedOptions.getFormUid() : undefined),
    getInputProps: (input: any) => getLockedInputProps(input, propsCtx(), formState.lock.value),
    getInputData: (input: any, index: number) => getInputData(input, index, valueCtx()),
    isVisible: (input: any) => isVisible(input, visibilityCtx()),
    isFieldRequired: (input: any) => resolveFieldFlag(input, 'required', visibilityCtx())
  };
}

/**
 * Engine plug-in points of the rich-text, code and map inputs.
 *
 * Without an engine these inputs are plain controls (a textarea; latitude/longitude fields) and say
 * nothing about it to the end user. A host that wants a real editor registers one by name
 * (`registerEditorEngine` / `registerMapEngine`) and either names it per field (`options: { engine: 'quill' }`)
 * or registers it as `'default'` to serve every such field. Only the developer is told, once, in the dev
 * console, that a field renders its plain fallback.
 */
import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue';
import { getEditorEngine, type EditorEngineInstance } from '../core/engines/editor';
import { warnOnceInDev } from '../utils/devWarnings';

export const DEFAULT_ENGINE = 'default';

interface EngineProps {
  modelValue?: unknown;
  engine?: string;
  engineOptions?: Record<string, any>;
  disabled?: boolean;
  readonly?: boolean;
  placeholder?: string;
  language?: string;
}

/**
 * The text engine (rich-text, code, editor): returns the element to mount it in and whether one is running.
 * The textarea fallback stays in the DOM, hidden, while an engine runs.
 */
export function useTextEngine(
  kind: 'rich-text' | 'code' | 'editor',
  props: EngineProps,
  emit: (event: 'update:modelValue' | 'change', value: string) => void
): { host: Ref<HTMLElement | null>; engineActive: Ref<boolean> } {
  const host = ref<HTMLElement | null>(null);
  const engineActive = ref(false);
  let instance: EditorEngineInstance | null = null;

  onMounted(() => {
    const name = props.engine || DEFAULT_ENGINE;
    const engine = getEditorEngine(name);

    if (!engine || !host.value) {
      warnOnceInDev(
        `${kind}:${name}`,
        props.engine
          ? `${kind}: the editor engine "${props.engine}" is not registered, so the field renders a plain textarea. Call registerEditorEngine('${props.engine}', engine) before the form mounts.`
          : `${kind}: no editor engine is registered, so the field renders a plain textarea. Register one with registerEditorEngine('${DEFAULT_ENGINE}', engine) or name it per field with options.engine.`
      );

      return;
    }

    instance = engine.mount(
      host.value,
      typeof props.modelValue === 'string' ? props.modelValue : '',
      {
        ...(props.engineOptions || {}),
        kind,
        language: props.language,
        readonly: !!props.readonly,
        disabled: !!props.disabled,
        placeholder: props.placeholder
      },
      (value: string) => {
        emit('update:modelValue', value);
        emit('change', value);
      }
    );
    engineActive.value = true;
  });

  watch(
    () => props.modelValue,
    value => {
      const next = typeof value === 'string' ? value : '';

      if (instance && instance.getValue() !== next) {
        instance.setValue(next);
      }
    }
  );

  onBeforeUnmount(() => {
    if (instance) {
      instance.destroy();
      instance = null;
      engineActive.value = false;
    }
  });

  return { host, engineActive };
}

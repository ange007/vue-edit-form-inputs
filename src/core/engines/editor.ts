// Editor engine registry (framework-agnostic)

export interface EditorEngineInstance {
  destroy(): void
  setValue(v: string): void
  getValue(): string
}

export interface EditorEngine {
  mount(
    el: HTMLElement,
    value: string,
    opts: Record<string, any>,
    onChange: (v: string) => void
  ): EditorEngineInstance
}

const editorEngines: Record<string, EditorEngine> = {};

export function registerEditorEngine(name: string, engine: EditorEngine): void {
  if (!name || typeof name !== 'string') {
return;
}

  editorEngines[name] = engine;
}

export function getEditorEngine(name?: string | null): EditorEngine | undefined {
  if (!name) {
return undefined;
}

  return editorEngines[name];
}

export function listEditorEngines(): string[] {
  return Object.keys(editorEngines);
}

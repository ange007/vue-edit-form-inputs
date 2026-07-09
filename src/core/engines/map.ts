// Map engine registry (framework-agnostic)

export interface Coordinates { lat: number; lng: number }

export interface MapEngineInstance {
  destroy(): void
  setValue(v: Coordinates | null): void
  getValue(): Coordinates | null
}

export interface MapEngine {
  mount(
    el: HTMLElement,
    value: Coordinates | null,
    opts: Record<string, any>,
    onChange: (v: Coordinates) => void
  ): MapEngineInstance
}

const mapEngines: Record<string, MapEngine> = {};

export function registerMapEngine(name: string, engine: MapEngine): void {
  if (!name || typeof name !== 'string') {
return;
}

  mapEngines[name] = engine;
}

export function getMapEngine(name?: string | null): MapEngine | undefined {
  if (!name) {
return undefined;
}

  return mapEngines[name];
}

export function listMapEngines(): string[] {
  return Object.keys(mapEngines);
}

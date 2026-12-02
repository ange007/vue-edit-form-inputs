import { createVuetify } from 'vuetify';

/**
 * A Vuetify 3 plugin instance that works in jsdom. Vuetify's theme reads `matchMedia` (with
 * `addEventListener`), its components observe sizes with `ResizeObserver` and its menus position
 * themselves with `visualViewport`; jsdom has none of the three.
 */
export function makeVuetify() {
  const g: any = globalThis;
  const viewport = {
    width: 1024,
    height: 768,
    scale: 1,
    offsetLeft: 0,
    offsetTop: 0,
    pageLeft: 0,
    pageTop: 0,
    addEventListener() {},
    removeEventListener() {}
  };

  g.matchMedia = () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {}
  });
  g.ResizeObserver =
    g.ResizeObserver ||
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  g.visualViewport = g.visualViewport || viewport;

  if (typeof window !== 'undefined') {
    (window as any).matchMedia = g.matchMedia;
    (window as any).visualViewport = g.visualViewport;
  }

  return createVuetify();
}

/**
 * Load Vuetify's components once, up front: Vite transforms the whole package on first use, which takes
 * seconds on a loaded machine (the full suite) and would eat the budget of the first test that mounts one.
 * Use as `beforeAll(warmVuetify, 120000)`.
 */
export async function warmVuetify() {
  await import('vuetify/components');
}

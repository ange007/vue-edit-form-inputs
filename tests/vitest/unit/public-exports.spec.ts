import { describe, it, expect, vi, afterEach } from 'vitest';

/**
 * The runtime exports of the package root, sorted. A change to the public surface (an export
 * added, removed or renamed) must be a deliberate edit of the snapshot in the same commit.
 */
describe('public exports', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('the package root exports exactly this set of runtime names', async () => {
    // The test setup puts the Vue module on `window.Vue`, which makes the root module's browser
    // auto-install call `Vue.use`; the root is imported here as a bundler would, without it.
    vi.stubGlobal('Vue', undefined);

    const names = Object.keys(await import('../../../src/index')).sort();

    expect(names).toMatchSnapshot();
  });
});

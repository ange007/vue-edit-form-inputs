import { describe, it, expect, vi, afterEach } from 'vitest';
import { isDev } from '../../../../src/utils/env';

describe('isDev', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('is true outside production (the test run)', () => {
    expect(isDev()).toBe(true);
  });

  it('is false in a production build', () => {
    vi.stubEnv('NODE_ENV', 'production');
    expect(isDev()).toBe(false);
  });

  it('stays quiet where there is no `process` (a browser bundle that nobody defined it for)', () => {
    vi.stubGlobal('process', undefined);
    expect(isDev()).toBe(false);
  });
});

/**
 * Dev-build check. `process.env.NODE_ENV` is written literally so consumer bundlers (Vite, webpack `define`)
 * replace it statically; without a bundler `process` may not exist (browser) and the check stays quiet.
 */
export const isDev = (): boolean => {
  try {
    return process.env.NODE_ENV !== 'production';
  } catch {
    return false;
  }
};

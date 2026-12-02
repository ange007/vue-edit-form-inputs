import { install } from './install';

/**
 * Browser auto-install: `import 'vue-edit-form-inputs/auto'` calls `Vue.use` on a global `Vue`. A separate entry so
 * importing one named export of the root does not run a side effect and the rest can be tree-shaken.
 */
if (typeof window !== 'undefined' && (window as any).Vue) {
  (window as any).Vue.use({ install });
}

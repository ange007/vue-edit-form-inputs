import { describe, it, expect } from 'vitest';
import { createApp } from 'vue';

import {
  install,
  defaultInstallOptions,
  SUPPORTED_UI_ADAPTERS,
  SUPPORTED_VALIDATION_PROVIDERS
} from '../../../../src/install';
import { createAdapter } from '../../../../src/adapters';

/**
 * Plugin install options: the exported defaults must name only what the
 * package actually implements.
 *
 * - `defaults.isFlatten` is `true`, matching the component (EditFormInputs.vue)
 *   and the composable (useEditFormInputs -> resolveIsFlatten) default.
 * - `SUPPORTED_UI_ADAPTERS` is exactly what `createUIAdapter()` can create.
 * - `SUPPORTED_VALIDATION_PROVIDERS` is exactly what the package uses.
 */

describe('install options', () => {
  describe('defaultInstallOptions', () => {
    it('defaults isFlatten to true, like the component and the composable', () => {
      expect(defaultInstallOptions.defaults?.isFlatten).toBe(true);
    });

    it('enables validation by default', () => {
      expect(defaultInstallOptions.validation?.enabled).toBe(true);
    });

    it('does not carry a validation provider (the option is not read by the package)', () => {
      expect(defaultInstallOptions.validation).not.toHaveProperty('provider');
    });

    it('defaults the UI adapter to native (no UI framework needed)', () => {
      expect(defaultInstallOptions.uiAdapter).toBe('native');
    });

    it('install() with no options provides the native adapter; a framework name provides that framework', () => {
      const provided = (options?: any) => {
        const app = createApp({ render: () => null });
        install(app, options);

        return (app as any)._context.provides.vueEditFormInputsUIAdapter.name;
      };

      expect(provided()).toBe('native');
      expect(provided({ uiAdapter: 'native' })).toBe('native');
      // host apps pass 'bootstrap3' - it must still be bootstrap-vue-next
      expect(provided({ uiAdapter: 'bootstrap3' })).toBe('bootstrap-vue3');
      expect(provided({ uiAdapter: 'bootstrap-vue' })).toBe('bootstrap-vue3');
      expect(provided({ uiAdapter: 'vuetify' })).toBe('vuetify3');
      expect(provided({ uiAdapter: 'tailwind' })).toBe('tailwind3');
    });

    it('keeps the other component defaults intact', () => {
      expect(defaultInstallOptions.defaults?.isMultiLang).toBe(false);
      expect(defaultInstallOptions.defaults?.debounceDelay).toBe(500);
      expect(defaultInstallOptions.componentPrefix).toBe('');
      expect(defaultInstallOptions.i18n?.locale).toBe('en');
    });
  });

  describe('SUPPORTED_UI_ADAPTERS', () => {
    it('lists only the adapters the plugin can create (createUIAdapter)', () => {
      expect([...SUPPORTED_UI_ADAPTERS].sort()).toEqual(['bootstrap-vue', 'native', 'tailwind', 'vuetify'].sort());
    });

    it('resolves to a real (non-native) adapter for every supported name (createAdapter)', () => {
      // The registry (src/adapters/index.ts) keys adapters by name and has the
      // install option's names as aliases ('bootstrap-vue' is bootstrap-vue-next,
      // 'vuetify' is Vuetify 3). createAdapter() falls back to the native adapter
      // for unknown names, so this guard catches a supported name without an
      // implementation.
      for (const name of SUPPORTED_UI_ADAPTERS.filter(n => n !== 'native')) {
        expect(createAdapter(name).name).not.toBe('native');
      }
    });

    it('has no duplicates', () => {
      expect(new Set(SUPPORTED_UI_ADAPTERS).size).toBe(SUPPORTED_UI_ADAPTERS.length);
    });
  });

  describe('SUPPORTED_VALIDATION_PROVIDERS', () => {
    it('contains only vee-validate (the provider the package ships)', () => {
      expect(SUPPORTED_VALIDATION_PROVIDERS).toEqual(['vee-validate']);
    });

    it('does not contain unimplemented providers such as custom', () => {
      expect(SUPPORTED_VALIDATION_PROVIDERS).not.toContain('custom');
    });
  });

  describe('install export', () => {
    it('exposes the install function', () => {
      expect(typeof install).toBe('function');
    });

    it('install has at most one required parameter (options are optional)', () => {
      expect(install.length).toBeLessThanOrEqual(1);
    });
  });
});

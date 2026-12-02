import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';
import { install } from '../../../../src/install';
import { mountShell, bootstrapClassesByField } from './shell-fixture';
import { compiledEfiCss } from '../../helpers/compiledStyles';
import { shellClasses, BOOTSTRAP_CLASS_MAP, isBootstrapAdapterName } from '../../../../src/composables/useShellClasses';

/**
 * Host apps render on the bootstrap-vue-next adapter (`uiAdapter: 'bootstrap3'`) with Bootstrap's CSS.
 * The core templates now write `efi-*` classes; the Bootstrap adapter adds the Bootstrap twins, so the markup
 * host apps see keeps every Bootstrap class it had.
 *
 * __fixtures__/bootstrap3-shell-classes.json was recorded from the code BEFORE the change (the Bootstrap
 * class names found in each top-level field of the same schema; capture.spec.ts regenerates it with
 * EFI_CAPTURE=1). After: each field still has every one.
 */
const before: Record<string, string[]> = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '__fixtures__/bootstrap3-shell-classes.json'), 'utf8')
);

/**
 * The one intended difference on the bootstrap path (GAP-11): the developer notices of the code and map inputs
 * ("this is a basic textarea fallback", "Basic map input... use the Map Input Plugin") were `alert alert-info`
 * boxes shown to end users; they are gone, with the margin classes that belonged to them.
 */
const REMOVED_ON_PURPOSE: Record<string, string[]> = {
  code: ['alert', 'alert-info', 'mb-2'],
  map: ['alert', 'alert-info', 'mb-0']
};

describe('bootstrap3 path keeps its Bootstrap markup', () => {
  it('every Bootstrap class recorded before the change is still on the same field', async () => {
    const wrapper = await mountShell('bootstrap-vue3');
    const after = bootstrapClassesByField(wrapper.element as Element);

    expect(Object.keys(after)).toEqual(Object.keys(before));

    for (const [field, classes] of Object.entries(before)) {
      const type = field.slice(field.indexOf(':') + 1);
      const missing = classes.filter(c => !after[field].includes(c) && !(REMOVED_ON_PURPOSE[type] || []).includes(c));

      expect(missing, `${field} lost ${missing.join(', ')}`).toEqual([]);
    }

    wrapper.unmount();
  });

  it('the key shell classes are there: label, error, help text, required marker', async () => {
    const wrapper = await mountShell('bootstrap3');
    const root = wrapper.element as Element;

    expect(root.querySelector('label.efi-label.form-label')).not.toBeNull();
    expect(root.querySelector('.efi-feedback.invalid-feedback.d-block')).not.toBeNull();
    expect(root.querySelector('.efi-help.form-text.text-muted')).not.toBeNull();
    expect(root.querySelector('.efi-required')).not.toBeNull();
    wrapper.unmount();
  });
});

describe('the way a host app installs it: app.use(plugin, uiAdapter bootstrap3)', () => {
  it('a form with no ui-adapter prop still gets the Bootstrap twins, nested forms included', async () => {
    const wrapper = mount(EditFormInputs as any, {
      props: {
        modelValue: { l: [{ x: 'one' }] },
        showErrors: true,
        schema: [
          { key: 'a', type: 'text', label: 'A', description: 'hint', required: true },
          { type: 'compact-list', key: 'l', label: 'L', inputs: [{ key: 'x', type: 'text', label: 'X' }] }
        ]
      },
      global: { plugins: [[{ install }, { uiAdapter: 'bootstrap3' }]] },
      attachTo: document.body
    });

    await flushPromises();
    await new Promise(r => setTimeout(r, 400));
    await (wrapper.vm as any).submit?.();
    await flushPromises();

    const root = wrapper.element as Element;

    expect(root.querySelectorAll('label.efi-label.form-label').length).toBeGreaterThanOrEqual(1);
    expect(root.querySelector('.efi-help.form-text.text-muted')).not.toBeNull();
    expect(root.querySelector('.efi-feedback.invalid-feedback.d-block')).not.toBeNull();
    // the compact-list row holds a nested form: its labels carry the twins too
    expect(root.querySelector('.cl-item label.efi-label.form-label')).not.toBeNull();
    wrapper.unmount();
  });
});

describe('shellClasses()', () => {
  it('native: only the efi classes', () => {
    expect(shellClasses(false, 'efi-label')).toEqual(['efi-label']);
    expect(shellClasses(false, 'efi-btn efi-btn--primary', { 'efi-check--inline': true, 'efi-x': false })).toEqual([
      'efi-btn',
      'efi-btn--primary',
      'efi-check--inline'
    ]);
  });

  it('bootstrap: the efi classes plus the Bootstrap twins, once each', () => {
    expect(shellClasses(true, 'efi-feedback', 'efi-feedback')).toEqual(['efi-feedback', 'invalid-feedback', 'd-block']);
    expect(shellClasses(true, 'efi-loading', 'efi-spinner')).toEqual([
      'efi-loading',
      'text-center',
      'my-3',
      'efi-spinner',
      'spinner-border'
    ]);
    expect(shellClasses(true, 'cl-item efi-flex efi-gap-2')).toEqual([
      'cl-item',
      'efi-flex',
      'd-flex',
      'efi-gap-2',
      'gap-2'
    ]);
  });

  it('every efi class in the map is styled (the compiled stylesheet, or the component that owns it)', () => {
    const css = compiledEfiCss();
    const columns = fs.readFileSync(
      path.resolve(__dirname, '../../../../src/components/structure/Columns.vue'),
      'utf8'
    );
    const missing = Object.keys(BOOTSTRAP_CLASS_MAP).filter(k => !css.includes(`.${k}`) && !columns.includes(`.${k}`));

    expect(missing).toEqual([]);
  });

  it('knows which adapter names are Bootstrap', () => {
    for (const n of ['bootstrap3', 'bootstrap-vue3', 'bootstrap-vue', 'bootstrap-vue-next']) {
      expect(isBootstrapAdapterName(n)).toBe(true);
    }

    for (const n of ['native', 'tailwind', 'vuetify3', '', undefined, null]) {
      expect(isBootstrapAdapterName(n)).toBe(false);
    }
  });
});

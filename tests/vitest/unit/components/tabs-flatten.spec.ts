/**
 * Tabs — flatten override + tabs-level key wrap (Phase 9).
 *
 * Verifies that:
 *  - schema option `flatten: true|false` overrides global isFlatten per-instance
 *  - when Tabs has its own `key`, currentData is nested under that key on emit
 *  - getTabData reads from the correct slice depending on key+flatten
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import Tabs from '../../../../src/components/structure/Tabs/index.vue';

const stubs = {
  EditFormInputs: {
    name: 'EditFormInputsStub',
    props: ['modelValue', 'schema'],
    template: '<div class="efi-stub" />'
  }
};

function makeInput(key: string, opts: Record<string, any> = {}, tabs: any[] = []) {
  return {
    getKey: () => key,
    getLabel: () => 'My Tabs',
    getOption: (k: string, fallback?: any) => (k in opts ? opts[k] : fallback),
    toObject: () => ({ key, tabs }),
    isDisabled: () => false,
    hasErrors: () => false
  };
}

const sampleTabs = [
  { key: 'main', label: 'Main', inputs: [{ key: 'text', type: 'text' }] },
  { key: 'seo', label: 'SEO', inputs: [{ key: 'title', type: 'text' }] }
];

describe('Tabs — isFlattenResolved', () => {
  it('falls back to true (default) when nothing is set', () => {
    const w = mount(Tabs, {
      props: { input: makeInput('', {}, sampleTabs), value: {} },
      global: { stubs }
    });
    expect(w.vm.isFlattenResolved).toBe(true);
  });

  it('respects global options.isFlatten=false', () => {
    const w = mount(Tabs, {
      props: { input: makeInput('', {}, sampleTabs), value: {}, options: { isFlatten: false } },
      global: { stubs }
    });
    expect(w.vm.isFlattenResolved).toBe(false);
  });

  it('schema option `flatten: false` overrides global isFlatten=true', () => {
    const w = mount(Tabs, {
      props: { input: makeInput('', { flatten: false }, sampleTabs), value: {}, options: { isFlatten: true } },
      global: { stubs }
    });
    expect(w.vm.isFlattenResolved).toBe(false);
  });

  it('schema option `flatten: true` overrides global isFlatten=false', () => {
    const w = mount(Tabs, {
      props: { input: makeInput('', { flatten: true }, sampleTabs), value: {}, options: { isFlatten: false } },
      global: { stubs }
    });
    expect(w.vm.isFlattenResolved).toBe(true);
  });
});

describe('Tabs — flatten mode (default)', () => {
  // Flat mode keeps **clean** keys, without the tab prefix. A deliberate decision - see
  // Tabs/index.vue:323: with prefixes the flat rows from the backend (work-tasks: {name, date_start})
  // did not match any `tab.` and every tab was rendered empty.
  //
  // The price of this model is stated plainly: two fields with the same key in different tabs
  // merge into one. The schema has to account for that.
  it('reads tab data from flat clear keys', () => {
    const w = mount(Tabs, {
      props: {
        input: makeInput('', {}, sampleTabs),
        value: { text: 'Hello', title: 'SEO Title' },
        options: { isFlatten: true }
      },
      global: { stubs }
    });
    expect(w.vm.getTabData(0)).toMatchObject({ text: 'Hello' });
    expect(w.vm.getTabData(1)).toMatchObject({ title: 'SEO Title' });
  });

  it('emits update with flat clear keys', () => {
    const w = mount(Tabs, {
      props: { input: makeInput('', {}, sampleTabs), value: {}, options: { isFlatten: true } },
      global: { stubs }
    });
    w.vm.onTabUpdate(0, { text: 'Hello' });
    const emitted = w.emitted('update:modelValue')!;
    expect(emitted[0][0]).toMatchObject({ text: 'Hello' });
  });
});

describe('Tabs — structured mode (flatten: false)', () => {
  it('reads tab data from nested object', () => {
    const w = mount(Tabs, {
      props: {
        input: makeInput('', { flatten: false }, sampleTabs),
        value: { main: { text: 'Hi' }, seo: { title: 'T' } },
        options: { isFlatten: true } // overridden by schema
      },
      global: { stubs }
    });
    expect(w.vm.getTabData(0)).toEqual({ text: 'Hi' });
    expect(w.vm.getTabData(1)).toEqual({ title: 'T' });
  });

  it('emits update with nested objects', () => {
    const w = mount(Tabs, {
      props: { input: makeInput('', { flatten: false }, sampleTabs), value: {} },
      global: { stubs }
    });
    w.vm.onTabUpdate(0, { text: 'Hi' });
    const payload = w.emitted('update:modelValue')![0][0] as any;
    expect(payload).toMatchObject({ main: { text: 'Hi' } });
  });
});

describe('Tabs — key-level wrap', () => {
  it('emits payload nested under tabs.key when key is present', () => {
    const w = mount(Tabs, {
      props: {
        input: makeInput('content', { flatten: false }, sampleTabs),
        value: {}
      },
      global: { stubs }
    });
    w.vm.onTabUpdate(0, { text: 'Hi' });
    const payload = w.emitted('update:modelValue')![0][0] as any;
    expect(payload).toEqual({ content: { main: { text: 'Hi' } } });
  });

  it('extracts initial data from parent[tabs.key] slice', () => {
    const w = mount(Tabs, {
      props: {
        input: makeInput('content', { flatten: false }, sampleTabs),
        value: { content: { main: { text: 'pre' } }, otherField: 'untouched' }
      },
      global: { stubs }
    });
    expect(w.vm.getTabData(0)).toEqual({ text: 'pre' });
  });

  it('no key — no wrap (backward compat)', () => {
    const w = mount(Tabs, {
      props: {
        input: makeInput('', { flatten: false }, sampleTabs),
        value: {}
      },
      global: { stubs }
    });
    w.vm.onTabUpdate(0, { text: 'X' });
    const payload = w.emitted('update:modelValue')![0][0] as any;
    expect(payload).toEqual({ main: { text: 'X' } });
    expect(payload.content).toBeUndefined();
  });
});

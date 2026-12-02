/**
 * The UI framework adapters are opt-in entries (`vue-edit-form-inputs/adapters/<name>`).
 *
 * The package root used to reach every framework's field components through lazy `import()`s.
 * A bundler follows those too, so a host on bootstrap-vue-next bundled the Vuetify 3 adapters as
 * well and its build failed without Vuetify installed - host apps stubbed them in vite.
 * Now nothing outside `src/entries/adapters/` imports a framework adapter, a field whose adapter
 * was not imported renders native markup (and the console names the entry), and importing the
 * entry is what makes a framework's fields appear.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';

import TextInput from '../../../../src/components/inputs/text/index.vue';
import CheckboxInput from '../../../../src/components/inputs/checkbox/index.vue';
import NativeTextAdapter from '../../../../src/components/inputs/text/adapters/native.vue';
import {
  hasAdapterPack,
  registerAdapterPack,
  resolveAdapterComponent,
  toAdapterKey
} from '../../../../src/adapters/components';

const SRC = path.resolve(__dirname, '../../../../src');
const FRAMEWORK_FILE = /adapters\/(?:bootstrap-vue[-\w]*|vuetify[-\w]*|tailwind)\.vue/;

const walk = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);

    return entry.isDirectory() ? walk(full) : [full];
  });

describe('UI adapter packs', () => {
  it('nothing outside src/entries/adapters imports a framework adapter component', () => {
    const offenders = walk(SRC)
      .filter(file => /\.(ts|vue|js)$/.test(file) && !file.includes(`${path.sep}entries${path.sep}adapters${path.sep}`))
      .filter(file => {
        // Only code: a comment that names an adapter file is not an import.
        const code = fs.readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '');
        const specifiers = [...code.matchAll(/(?:import\s*\(\s*|from\s*)['"`]([^'"`]+)['"`]/g)].map(m => m[1]);

        return specifiers.some(specifier => FRAMEWORK_FILE.test(specifier));
      })
      .map(file => path.relative(SRC, file));

    expect(offenders).toEqual([]);
  });

  it('maps every adapter spelling the fields, the plugin and vue-block-builder use', () => {
    expect(toAdapterKey('bootstrap-vue3')).toBe('bootstrap3');
    expect(toAdapterKey('bootstrap-vue-next')).toBe('bootstrap3');
    expect(toAdapterKey('bootstrap3')).toBe('bootstrap3');
    expect(toAdapterKey('bootstrapVue3')).toBe('bootstrap3');
    expect(toAdapterKey('bootstrap-vue')).toBe('bootstrap3');
    expect(toAdapterKey('vuetify')).toBe('vuetify3');
    expect(toAdapterKey('vuetify-3')).toBe('vuetify3');
    expect(toAdapterKey('tailwind-vue3')).toBe('tailwind');
    expect(toAdapterKey('native')).toBe('native');
    expect(toAdapterKey('element-ui')).toBe('native');
    expect(toAdapterKey(undefined)).toBe('native');
  });
});

describe('A field whose adapter pack was not imported', () => {
  it('renders its native component and names the entry to import, once', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect(hasAdapterPack('vuetify3')).toBe(false);
    expect(resolveAdapterComponent('text', 'vuetify3', NativeTextAdapter)).toBe(NativeTextAdapter);
    expect(resolveAdapterComponent('select', 'vuetify3', null)).toBe(null);

    const messages = warn.mock.calls.map(call => String(call[0])).filter(m => m.includes('vuetify3'));

    expect(messages).toHaveLength(1);
    expect(messages[0]).toContain('vue-edit-form-inputs/adapters/vuetify3');
    warn.mockRestore();
  });

  it('a text field renders the native adapter', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = mount(TextInput, { props: { adapter: 'vuetify', modelValue: 'x' } });

    await flushPromises();

    expect(wrapper.findComponent(NativeTextAdapter).exists()).toBe(true);
    expect(wrapper.find('input').element.value).toBe('x');
    // A mounted field re-resolves when its pack registers (the last test registers every pack).
    wrapper.unmount();
  });

  it('a field with no native component falls back to its inline markup', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = mount(CheckboxInput, { props: { adapter: 'tailwind', modelValue: true } });

    await flushPromises();

    expect(wrapper.find('input[type="checkbox"]').exists()).toBe(true);
    wrapper.unmount();
  });
});

describe('Registering a pack', () => {
  it('a field already on screen switches to the registered component', async () => {
    const Marker = {
      name: 'MarkerTextAdapter',
      props: ['modelValue'],
      template: '<em class="marker">{{ modelValue }}</em>'
    };
    const wrapper = mount(TextInput, { props: { adapter: 'bootstrap3', modelValue: 'hello' } });

    await flushPromises();
    expect(wrapper.find('em.marker').exists()).toBe(false);

    registerAdapterPack({ key: 'bootstrap3', components: { text: Marker } });
    await flushPromises();

    expect(wrapper.find('em.marker').text()).toBe('hello');
    expect(hasAdapterPack('bootstrap-vue3')).toBe(true);
    wrapper.unmount();
  });

  it('the bootstrap-vue3 entry gives a text field the bootstrap-vue-next adapter', async () => {
    await import('../../../../src/entries/adapters/bootstrap-vue3');
    const BsText = (await import('../../../../src/components/inputs/text/adapters/bootstrap-vue3.vue')).default;

    const wrapper = mount(TextInput, { props: { adapter: 'bootstrap3', modelValue: 'v' } });

    await flushPromises();
    await flushPromises();

    expect(wrapper.findComponent(BsText).exists()).toBe(true);
  });
});

// Last: importing every entry registers every pack, which the tests above must not see.
describe('The adapter entries', () => {
  it('every framework entry registers all fields and all structure parts', async () => {
    const parts = [
      'checkbox',
      'checkbox-group',
      'color',
      'date',
      'file',
      'number',
      'radio',
      'range',
      'select',
      'spin-number',
      'switch',
      'tags',
      'text',
      'textarea',
      'time',
      'structure/List',
      'structure/MultiLangSection',
      'structure/Section',
      'structure/Tabs'
    ];

    for (const name of ['bootstrap-vue3', 'vuetify3', 'tailwind']) {
      const entry = await import(`../../../../src/entries/adapters/${name}.ts`);

      expect(Object.keys(entry.default.components).sort(), name).toEqual([...parts].sort());
      expect(entry.adapter.name, name).toBeTruthy();
    }

    const native = await import('../../../../src/entries/adapters/native.ts');

    expect(native.default).toEqual({ key: 'native', components: {} });
    expect(native.adapter.name).toBe('native');
  });
});

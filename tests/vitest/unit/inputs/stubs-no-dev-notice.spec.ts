import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import RichText from '../../../../src/components/inputs/rich-text/index.vue';
import Code from '../../../../src/components/inputs/code/index.vue';
import MapInput from '../../../../src/components/inputs/map/index.vue';
import Editor from '../../../../src/components/inputs/editor/index.vue';
import { mountForm } from '../../helpers/mountForm';
import { resetDevWarnings } from '../../../../src/utils/devWarnings';
import { registerEditorEngine, registerMapEngine } from '../../../../src/index';

/**
 * GAP-11: rich-text and code without an editor engine render a plain textarea and say NOTHING to the end user
 * (the old "this is a basic textarea fallback" notice was addressed to the developer); the map without an engine
 * renders latitude/longitude fields with no default city. The developer hears about it once, in the dev console.
 */
// The one line the end user does see (i18n richText.noEngine): a muted hint under rich-text / editor.
const NO_ENGINE_HINT = 'No editor is registered: the HTML is edited as text.';
const DEV_NOTICE = /fallback|plugin|textarea|Info:|Map Input|advanced features|register/i;

describe('rich-text / code / editor / map without an engine: no developer notice for the end user', () => {
  let warn: any;

  beforeEach(() => {
    resetDevWarnings();
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    warn.mockRestore();
  });

  it('rich-text: a bare textarea, no text node of explanation', async () => {
    const w = mount(RichText as any, { props: { modelValue: 'hello' } });

    await flushPromises();

    expect(w.find('.rich-text-notice').exists()).toBe(false);
    expect(w.text()).toBe(NO_ENGINE_HINT);
    expect(w.text().replace(NO_ENGINE_HINT, '')).not.toMatch(DEV_NOTICE);
    expect((w.find('textarea').element as HTMLTextAreaElement).value).toBe('hello');
    expect(w.find('textarea').isVisible()).toBe(true);
  });

  it('code: a bare monospace textarea, no alert', async () => {
    const w = mount(Code as any, { props: { modelValue: '{}' } });

    await flushPromises();

    expect(w.find('.alert, .efi-alert').exists()).toBe(false);
    expect(w.text()).toBe('');
    expect(w.find('textarea').classes()).toContain('efi-control--mono');
  });

  it('editor: a bare textarea', async () => {
    const w = mount(Editor as any, { props: { modelValue: 'x' } });

    await flushPromises();

    expect(w.text()).toBe(NO_ENGINE_HINT);
    expect(w.find('textarea').isVisible()).toBe(true);
  });

  it('map: latitude/longitude fields, no explanation, no default city coordinates', async () => {
    const w = mount(MapInput as any, { props: { modelValue: null } });

    await flushPromises();

    const html = w.html();

    expect(w.text()).not.toMatch(/Map Input|Map Input Plugin|advanced features|interactive map/i);
    expect(w.find('.efi-alert, .alert').exists()).toBe(false);
    expect(html).not.toContain('50.4501');
    expect(html).not.toContain('30.5234');

    const inputs = w.findAll('input[type="number"]');

    expect(inputs).toHaveLength(2);
    inputs.forEach(i => expect(i.attributes('placeholder')).toBeUndefined());
    expect(w.text()).toContain('Latitude');
    expect(w.text()).toContain('Longitude');
  });

  it('map keeps a coordinate of 0 (the equator and the meridian are real places)', async () => {
    const w = mount(MapInput as any, { props: { modelValue: { address: 'x', coordinates: [0, 0] } } });

    expect((w.findAll('input[type="number"]')[0].element as HTMLInputElement).value).toBe('0');
    expect((w.findAll('input[type="number"]')[1].element as HTMLInputElement).value).toBe('0');
  });

  it('in a form: the end user sees no notice for a rich-text, a code and a map field', async () => {
    const form = await mountForm([
      { key: 'body', type: 'rich-text', label: 'Body' },
      { key: 'snippet', type: 'code', label: 'Snippet' },
      { key: 'place', type: 'map', label: 'Place' }
    ]);

    expect(form.text().replace(NO_ENGINE_HINT, '')).not.toMatch(DEV_NOTICE);
    expect(form.find('textarea').exists()).toBe(true);
    expect(form.html()).not.toContain('50.4501');
  });

  it('the developer is told once, in the dev console, per kind', async () => {
    mount(RichText as any, { props: { modelValue: '' } });
    mount(RichText as any, { props: { modelValue: '' } });
    mount(Code as any, { props: { modelValue: '' } });
    mount(MapInput as any, { props: { modelValue: null } });
    await flushPromises();

    const messages = warn.mock.calls.map((c: any[]) => String(c[0]));

    expect(messages.filter((m: string) => m.includes('rich-text'))).toHaveLength(1);
    expect(messages.filter((m: string) => m.includes('code'))).toHaveLength(1);
    expect(messages.filter((m: string) => m.includes('map'))).toHaveLength(1);
    expect(messages.every((m: string) => m.startsWith('[vue-edit-form-inputs]'))).toBe(true);
    expect(messages.join('\n')).toContain('registerEditorEngine');
    expect(messages.join('\n')).toContain('registerMapEngine');
  });

  it('a named engine that is not registered is named in the warning, and the textarea still works', async () => {
    const w = mount(RichText as any, { props: { modelValue: '', engine: 'quill' } });

    await flushPromises();

    expect(warn.mock.calls.map((c: any[]) => String(c[0])).join('\n')).toContain('"quill" is not registered');
    expect(w.find('textarea').isVisible()).toBe(true);
  });

  it('production builds print nothing', async () => {
    const env = process.env.NODE_ENV;

    process.env.NODE_ENV = 'production';
    mount(RichText as any, { props: { modelValue: '' } });
    mount(MapInput as any, { props: { modelValue: null } });
    await flushPromises();
    process.env.NODE_ENV = env;

    expect(warn).not.toHaveBeenCalled();
  });
});

describe('a registered engine takes the place of the textarea', () => {
  const makeEngine = () => {
    const log: string[] = [];
    let onChange: (v: string) => void = () => {};
    let value = '';
    const engine = {
      mount: (el: HTMLElement, v: string, opts: Record<string, any>, cb: (v: string) => void) => {
        log.push(`mount:${v}:${opts.kind}:${opts.language || ''}:${opts.flavour || ''}`);
        el.setAttribute('data-engine', 'on');
        value = v;
        onChange = cb;

        return {
          destroy: () => {
            log.push('destroy');
          },
          setValue: (next: string) => {
            value = next;
            log.push(`set:${next}`);
          },
          getValue: () => value
        };
      }
    };

    return {
      engine,
      log,
      type: (v: string) => {
        value = v;
        onChange(v);
      }
    };
  };

  it('rich-text: mounts the named engine, hides the textarea, forwards changes, syncs, destroys', async () => {
    const { engine, log, type } = makeEngine();

    registerEditorEngine('fake-rich', engine);

    const w = mount(RichText as any, {
      props: { modelValue: 'a', engine: 'fake-rich', engineOptions: { flavour: 'x' } }
    });

    await flushPromises();

    expect(log).toEqual(['mount:a:rich-text::x']);
    expect(w.find('.rich-text-engine').attributes('data-engine')).toBe('on');
    expect(w.find('.rich-text-engine').isVisible()).toBe(true);
    expect(w.find('textarea').isVisible()).toBe(false);

    type('b');
    expect(w.emitted('update:modelValue')![0]).toEqual(['b']);
    expect(w.emitted('change')![0]).toEqual(['b']);

    await w.setProps({ modelValue: 'c' });
    expect(log).toContain('set:c');

    w.unmount();
    expect(log).toContain('destroy');
  });

  it('code: gets the language and kind', async () => {
    const { engine, log } = makeEngine();

    registerEditorEngine('fake-code', engine);
    mount(Code as any, { props: { modelValue: '{}', engine: 'fake-code', language: 'json' } });
    await flushPromises();

    expect(log).toEqual(['mount:{}:code:json:']);
  });

  it('a form field names its engine through options.engine', async () => {
    const { engine, log } = makeEngine();

    registerEditorEngine('fake-form', engine);

    const form = await mountForm(
      [{ key: 'body', type: 'rich-text', label: 'Body', options: { engine: 'fake-form' } }],
      { modelValue: { body: 'hi' } }
    );

    expect(log).toEqual(['mount:hi:rich-text::']);
    expect(form.find('.rich-text-engine').attributes('data-engine')).toBe('on');
  });

  it('map: a registered map engine is mounted with the point and writes lat/lng back', async () => {
    const calls: any[] = [];
    let push: (p: { lat: number; lng: number }) => void = () => {};

    registerMapEngine('fake-map', {
      mount: (el: HTMLElement, v: any, _o: any, cb: (p: { lat: number; lng: number }) => void) => {
        calls.push(v);
        push = cb;
        el.setAttribute('data-engine', 'on');

        return { destroy: () => calls.push('destroy'), setValue: (p: any) => calls.push(p), getValue: () => null };
      }
    });

    const w = mount(MapInput as any, {
      props: { modelValue: { address: 'a', coordinates: [1, 2] }, engine: 'fake-map' }
    });

    await flushPromises();

    expect(calls[0]).toEqual({ lat: 1, lng: 2 });
    expect(w.find('.map-engine').isVisible()).toBe(true);

    push({ lat: 10.5, lng: -20.25 });
    await flushPromises();
    expect(w.emitted('update:modelValue')!.pop()).toEqual([{ address: 'a', coordinates: [10.5, -20.25] }]);
    w.unmount();
    expect(calls).toContain('destroy');
  });

  it('an engine registered as "default" serves a field that names none', async () => {
    const { engine, log } = makeEngine();

    registerEditorEngine('default', engine);
    mount(RichText as any, { props: { modelValue: 'd' } });
    await flushPromises();

    expect(log).toEqual(['mount:d:rich-text::']);
  });
});

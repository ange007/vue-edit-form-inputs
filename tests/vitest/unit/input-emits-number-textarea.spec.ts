/**
 * efi-perf-full-validate-per-keystroke, stage 2: the number and textarea WRAPPERS
 * must report each user change with a single `update:modelValue` emit.
 *
 * The bug this spec pins: `EditFormInputs.vue` binds `@input`, `@change` and
 * `@update:modelValue` to the same `onInput` handler. Whenever a wrapper fires
 * more than one of those events for a single keystroke, the form store is
 * written — and, with validateOnChange, fully re-validated — twice per key.
 * Two double-fire sources existed:
 *
 *  1. number wrapper: `handleInput` emitted BOTH `update:modelValue` and `input`
 *     for every keystroke (native path and every adapter path).
 *  2. textarea wrapper: the adapter `<component :is>` block bound BOTH
 *     `@update:modelValue` and `@input` to `handleInput`, while framework
 *     adapters (adapterHelpers `createValueHandlers`, bootstrap-vue, vuetify3,
 *     bootstrap-vue3) emit both events per keystroke.
 *
 * Contract pinned here:
 * - one keystroke -> exactly one `update:modelValue` emit from the wrapper,
 *   no wrapper-level `input` emit on value change;
 * - the wrapper stays a faithful single-event bridge for adapters that emit
 *   both `update:modelValue` and `input` (the dedupe happens in the wrapper,
 *   not in the adapter);
 * - multiLang textarea keeps emitting a single `update:modelValue` (the
 *   per-language object) per keystroke;
 * - `change` events stay un-doubled and separate from the value stream.
 *
 * Seams: `adapter: 'native'` renders the wrapper's own markup (no framework
 * needed); adapter paths register a minimal stub through `registerAdapterPack`.
 * NOTE: `resolveAdapterComponent` looks up the pack by the NORMALIZED key
 * (`toAdapterKey('bootstrap-vue3') === 'bootstrap3'`) while `registerAdapterPack`
 * stores under the raw `pack.key`, so the stub must be registered under
 * `key: 'bootstrap3'` (not `'bootstrap-vue3'`) or the native fallback silently
 * renders instead of the stub.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { defineComponent, h } from 'vue';
import { mount, type MountingOptions } from '@vue/test-utils';

import NumberInput from '../../../src/components/inputs/number/index.vue';
import TextareaInput from '../../../src/components/inputs/textarea/index.vue';
import { registerAdapterPack } from '../../../src/adapters/components';

// The shared helper lives at tests/vitest/helpers/mountInput.ts, outside the
// tsconfig `rootDir` (src). Importing it makes validate_code (tsc) fail with
// TS6059, so it is mirrored here; behavior is identical to the shared helper.
function mountInput(component: any, props: Record<string, any> = {}, opts: MountingOptions<any> = {}) {
  return mount(component, {
    props: { adapter: 'native', modelValue: null, ...props },
    ...opts
  });
}

// `registerAdapterPack` writes into the module-global pack registry (and bumps
// a reactive revision) with no unregister. A test that registers a stub and
// leaves it behind would leak into any later adapter test in this file, so the
// stubs are registered in `beforeEach` with the same key/shape they replace.
// One stub per test also keeps the `key` (`bootstrap3`) in a single place.
const registerStubs = (components: Record<string, unknown>) => registerAdapterPack({ key: 'bootstrap3', components });

/**
 * A stub framework control that emits BOTH `update:modelValue` and `input` per
 * value change — the current shape of the framework adapters (createValueHandlers
 * and friends). The wrapper must bridge exactly one event upward.
 */
function valueControl(label: string, as: 'input' | 'textarea') {
  return defineComponent({
    name: label,
    props: ['modelValue'],
    // Must mirror the real framework adapters (e.g. src/adapters/base/native.ts):
    // they declare `change` in `emits`. Without that, the wrapper's `@change`
    // is NOT consumed as a component listener and instead falls through onto the
    // stub's root DOM element as a *native* listener, so one `trigger('change')`
    // fires both the stub's `emit('change', value)` AND the fallthrough handler
    // with the raw Event — a false double `change` that is a stub artifact, not a
    // wrapper bug.
    emits: ['update:modelValue', 'input', 'change'],
    setup(props, { emit }) {
      return () =>
        h(as, {
          value: props.modelValue == null ? '' : String(props.modelValue),
          onInput: (event: Event) => {
            const value = (event.target as HTMLInputElement).value;
            emit('update:modelValue', value);
            emit('input', value);
          },
          onChange: (event: Event) => {
            emit('change', (event.target as HTMLInputElement).value);
          }
        });
    }
  });
}

/**
 * One keystroke against a real native control. Triggers ONLY `input` (a real
 * keystroke does not fire `change` — that is a commit event on blur). `setValue`
 * is deliberately not used: it fires `change` too, and in multiLang mode the
 * wrapper's `change` handler is a legitimate second value commit, which is not
 * the bug this spec pins.
 */
const typeInto = async (wrapper: ReturnType<typeof mountInput>, selector: string, text: string) => {
  const el = wrapper.find(selector);
  (el.element as HTMLInputElement | HTMLTextAreaElement).value = text;
  await el.trigger('input');
  await wrapper.vm.$nextTick();
};

describe('NumberInput — single update:modelValue per change (no duplicate input emit)', () => {
  beforeEach(() => {
    registerStubs({ number: valueControl('S2NumberStub', 'input') });
  });

  it('native: typing emits exactly one update:modelValue and no input event', async () => {
    const wrapper = mountInput(NumberInput, { modelValue: 0 });
    await typeInto(wrapper, 'input[type="number"]', '42');

    expect(wrapper.emitted('update:modelValue')).toEqual([[42]]);
    expect(wrapper.emitted('input')).toBeUndefined();
  });

  it('native: clearing the field emits a single null', async () => {
    const wrapper = mountInput(NumberInput, { modelValue: 7 });
    await typeInto(wrapper, 'input[type="number"]', '');

    expect(wrapper.emitted('update:modelValue')).toEqual([[null]]);
    expect(wrapper.emitted('input')).toBeUndefined();
  });

  it('adapter that emits both update:modelValue and input: the wrapper bridges exactly one event', async () => {
    const wrapper = mountInput(NumberInput, { adapter: 'bootstrap-vue3', modelValue: 0 });
    await typeInto(wrapper, 'input', '15');

    // The stub fired update:modelValue AND input once each; the wrapper must
    // have emitted update:modelValue exactly once, and no `input` of its own.
    // The payload is a string because the stub passes the raw value through —
    // real framework adapters parse to number first, so the wrapper's contract
    // is the event COUNT, not the value type.
    expect(wrapper.emitted('update:modelValue')).toEqual([['15']]);
    expect(wrapper.emitted('input')).toBeUndefined();
  });

  it('adapter: a change still arrives as `change`, un-doubled', async () => {
    const wrapper = mountInput(NumberInput, { adapter: 'bootstrap-vue3', modelValue: 0 });
    const el = wrapper.find('input');
    (el.element as HTMLInputElement).value = '8';
    await el.trigger('change');

    expect(wrapper.emitted('change')).toEqual([['8']]);
    expect(wrapper.emitted('update:modelValue') ?? []).toHaveLength(0);
  });
});

describe('TextareaInput — single update:modelValue per change (no duplicate input emit)', () => {
  beforeEach(() => {
    registerStubs({ textarea: valueControl('S2TextareaStub', 'textarea') });
  });

  it('native: typing emits exactly one update:modelValue', async () => {
    const wrapper = mountInput(TextareaInput, { modelValue: '' });
    await typeInto(wrapper, 'textarea', 'hello');

    expect(wrapper.emitted('update:modelValue')).toEqual([['hello']]);
    expect(wrapper.emitted('update:modelValue')!).toHaveLength(1);
    // Same half of the contract as the number tests above: the wrapper must
    // not also bridge the native `input` event, or a host binding both
    // `@input` and `@update:modelValue` writes the form twice.
    expect(wrapper.emitted('input')).toBeUndefined();
  });

  it('adapter that emits both update:modelValue and input: the wrapper bridges exactly one event', async () => {
    const wrapper = mountInput(TextareaInput, { adapter: 'bootstrap-vue3', modelValue: '' });
    await typeInto(wrapper, 'textarea', 'typed');

    // Before the fix the wrapper bound both @update:modelValue and @input to
    // handleInput, so this emitted twice for a single keystroke.
    expect(wrapper.emitted('update:modelValue')).toEqual([['typed']]);
    expect(wrapper.emitted('input')).toBeUndefined();
  });

  it('multiLang: typing into one language emits one per-language object', async () => {
    const wrapper = mountInput(TextareaInput, {
      modelValue: { en: 'a', uk: 'hi' },
      multiLang: true,
      currentLanguage: 'uk'
    });
    await typeInto(wrapper, 'textarea', 'edited');

    expect(wrapper.emitted('update:modelValue')).toEqual([[{ en: 'a', uk: 'edited' }]]);
  });

  it('multiLang with a plain-string model value: single emit of the per-language object', async () => {
    const wrapper = mountInput(TextareaInput, {
      modelValue: 'plain',
      multiLang: true,
      currentLanguage: 'en'
    });
    await typeInto(wrapper, 'textarea', 'edited');

    // A plain-string model is folded into the per-language shape on first write.
    expect(wrapper.emitted('update:modelValue')).toEqual([[{ en: 'edited' }]]);
  });

  it('native: a change still arrives as `change`, un-doubled', async () => {
    const wrapper = mountInput(TextareaInput, { modelValue: '' });
    const el = wrapper.find('textarea');
    (el.element as HTMLTextAreaElement).value = 'x';
    await el.trigger('change');

    expect(wrapper.emitted('change')).toEqual([['x']]);
    expect(wrapper.emitted('update:modelValue') ?? []).toHaveLength(0);
  });
});

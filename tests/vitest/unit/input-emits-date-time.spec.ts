/**
 * efi-perf-full-validate-per-keystroke, stage 3: the date and time WRAPPERS
 * must report each value change with a single `update:modelValue` emit.
 *
 * The bug this spec pins: `EditFormInputs.vue` binds `@input`, `@change` and
 * `@update:modelValue` to the same `onInput` handler. Whenever a wrapper fires
 * more than one of those events for a single change, the form store is
 * written — and, with validateOnChange, fully re-validated — twice per change.
 * Two double-fire sources existed:
 *
 *  1. date wrapper: `handleInput` emitted BOTH `update:modelValue` and `input`
 *     for every change (native path and every adapter path).
 *  2. date wrapper: the adapter `<component :is>` block bound BOTH
 *     `@update:modelValue` and `@input` to `handleInput`, while framework
 *     adapters (bootstrap-vue, bootstrap-vue3, vuetify, vuetify3, tailwind)
 *     emit both events per change.
 *  3. time wrapper: `handleInput` emitted BOTH `update:modelValue` and `input`
 *     for every change (native path and every adapter path).
 *
 * Contract pinned here:
 * - one value change -> exactly one `update:modelValue` emit from the wrapper,
 *   no wrapper-level `input` emit on value change;
 * - the wrapper stays a faithful single-event bridge for adapters that emit
 *   both `update:modelValue` and `input` (the dedupe happens in the wrapper,
 *   not in the adapter);
 * - `change` events stay un-doubled and separate from the value stream.
 *
 * Seams: `adapter: 'native'` renders the wrapper's own markup (no framework
 * needed); adapter paths register a minimal stub through `registerAdapterPack`.
 * NOTE: `resolveAdapterComponent` looks up the pack by the NORMALIZED key
 * (`toAdapterKey('bootstrap-vue3') === 'bootstrap3'`) while `registerAdapterPack`
 * stores under the raw `pack.key`, so the stub must be registered under
 * `key: 'bootstrap3'` (not `'bootstrap-vue3'`) or the native fallback silently
 * renders instead of the stub. The date wrapper only renders the adapter for
 * `type !== 'date-time'`, so the stub tests use the default `type: 'date'`.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { defineComponent, h } from 'vue';
import { mount, type MountingOptions } from '@vue/test-utils';

import DateInput from '../../../src/components/inputs/date/index.vue';
import TimeInput from '../../../src/components/inputs/time/index.vue';
import { registerAdapterPack } from '../../../src/adapters/components';

// The shared helper lives at tests/vitest/helpers/mountInput.ts, outside the
// tsconfig `rootDir` (src). Importing it makes validate_code (tsc) fail with
// TS6059, so it is mirrored here; behavior is identical to the shared helper.
// If the rootDir constraint is ever relaxed, replace the mirror with an import
// of the shared helper — do not keep two copies drifting.
function mountInput(component: any, props: Record<string, any> = {}, opts: MountingOptions<any> = {}) {
  return mount(component, {
    props: { adapter: 'native', modelValue: null, ...props },
    ...opts
  });
}

// `registerAdapterPack` writes into the module-global pack registry (and bumps
// a reactive revision) and has no unregister, so a stub is re-registered in
// `beforeEach` with the same key/shape it replaces — the pattern the s2
// number/textarea spec uses. The registry is a module-global, but vitest
// isolates each spec file's module graph by default (`isolate: true`), so
// nothing registered here can leak into another file; and no other spec relies
// on a pre-existing `bootstrap` pack part, so clearing the key to `{}` between
// tests would only add risk (a real pack registered later merges into whatever
// is there) for no measurable benefit.
const registerStubs = (components: Record<string, unknown>) => registerAdapterPack({ key: 'bootstrap3', components });

/**
 * A stub framework control that emits BOTH `update:modelValue` and `input` per
 * value change — the current shape of the framework adapters (bootstrap-vue,
 * bootstrap-vue3, vuetify, vuetify3, tailwind). The wrapper must bridge
 * exactly one event upward.
 */
function valueControl(label: string) {
  return defineComponent({
    name: label,
    props: ['modelValue'],
    // Must mirror the real framework adapters (e.g. src/components/inputs/date/adapters/*):
    // they declare `change` in `emits`. Without that, the wrapper's `@change`
    // is NOT consumed as a component listener and instead falls through onto the
    // stub's root DOM element as a *native* listener, so one `trigger('change')`
    // fires both the stub's `emit('change', value)` AND the fallthrough handler
    // with the raw Event — a false double `change` that is a stub artifact, not a
    // wrapper bug.
    emits: ['update:modelValue', 'input', 'change'],
    setup(props, { emit }) {
      return () =>
        h('input', {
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
 * One change against a real native control. Triggers ONLY `input` (a real
 * keystroke does not fire `change` — that is a commit event on blur).
 * `setValue` is deliberately not used: it fires `change` too, which is a
 * separate commit path and not the bug this spec pins.
 */
const typeInto = async (wrapper: ReturnType<typeof mountInput>, selector: string, text: string) => {
  const el = wrapper.find(selector);
  (el.element as HTMLInputElement).value = text;
  await el.trigger('input');
  await wrapper.vm.$nextTick();
};

describe('DateInput — single update:modelValue per change (no duplicate input emit)', () => {
  beforeEach(() => {
    registerStubs({ date: valueControl('S3DateStub') });
  });

  it('native date: a change emits exactly one update:modelValue and no input event', async () => {
    const wrapper = mountInput(DateInput, { modelValue: '' });
    await typeInto(wrapper, 'input[type="date"]', '2024-06-30');

    expect(wrapper.emitted('update:modelValue')).toEqual([['2024-06-30']]);
    expect(wrapper.emitted('input')).toBeUndefined();
  });

  it('native date-time (datetime-local): a change emits exactly one update:modelValue and no input event', async () => {
    const wrapper = mountInput(DateInput, { type: 'date-time', modelValue: '' });
    await typeInto(wrapper, 'input[type="datetime-local"]', '2024-06-30T15:30');

    expect(wrapper.emitted('update:modelValue')).toEqual([['2024-06-30T15:30']]);
    expect(wrapper.emitted('input')).toBeUndefined();
  });

  it('adapter that emits both update:modelValue and input: the wrapper bridges exactly one event', async () => {
    const wrapper = mountInput(DateInput, { adapter: 'bootstrap-vue3', modelValue: '' });
    await typeInto(wrapper, 'input', '2024-07-01');

    // The stub fired update:modelValue AND input once each; the wrapper must
    // have emitted update:modelValue exactly once, and no `input` of its own.
    // Before the fix the wrapper bound both @update:modelValue and @input to
    // handleInput (which emitted both events), so this doubled to [[v], [v]].
    expect(wrapper.emitted('update:modelValue')).toEqual([['2024-07-01']]);
    expect(wrapper.emitted('input')).toBeUndefined();
  });

  it('native: a change still arrives as `change`, un-doubled', async () => {
    const wrapper = mountInput(DateInput, { modelValue: '' });
    const el = wrapper.find('input[type="date"]');
    (el.element as HTMLInputElement).value = '2024-07-02';
    await el.trigger('change');

    expect(wrapper.emitted('change')).toEqual([['2024-07-02']]);
    expect(wrapper.emitted('update:modelValue') ?? []).toHaveLength(0);
  });
});

describe('TimeInput — single update:modelValue per change (no duplicate input emit)', () => {
  beforeEach(() => {
    registerStubs({ time: valueControl('S3TimeStub') });
  });

  it('native: a change emits exactly one update:modelValue and no input event', async () => {
    const wrapper = mountInput(TimeInput, { modelValue: '' });
    await typeInto(wrapper, 'input[type="time"]', '14:45');

    expect(wrapper.emitted('update:modelValue')).toEqual([['14:45']]);
    expect(wrapper.emitted('input')).toBeUndefined();
  });

  it('adapter that emits both update:modelValue and input: the wrapper bridges exactly one event', async () => {
    const wrapper = mountInput(TimeInput, { adapter: 'bootstrap-vue3', modelValue: '' });
    await typeInto(wrapper, 'input', '15:30');

    // The stub fired update:modelValue AND input once each; the wrapper must
    // have emitted update:modelValue exactly once, and no `input` of its own.
    expect(wrapper.emitted('update:modelValue')).toEqual([['15:30']]);
    expect(wrapper.emitted('input')).toBeUndefined();
  });

  it('native: a change still arrives as `change`, un-doubled', async () => {
    const wrapper = mountInput(TimeInput, { modelValue: '' });
    const el = wrapper.find('input[type="time"]');
    (el.element as HTMLInputElement).value = '16:00';
    await el.trigger('change');

    expect(wrapper.emitted('change')).toEqual([['16:00']]);
    expect(wrapper.emitted('update:modelValue') ?? []).toHaveLength(0);
  });
});

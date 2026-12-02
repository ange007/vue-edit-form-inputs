// @vitest-environment jsdom
/**
 * The one condition evaluator (`visible`, the older `condition`, `hidden`): every form it accepts.
 */
import { describe, it, expect } from 'vitest';
import {
  evalCondition,
  evalLegacyCondition,
  dataConditionCtx,
  isConditionForm
} from '../../../../src/schema/conditions';
import { resolveFieldFlag } from '../../../../src/utils/form/inputConditions';
import { mountForm } from '../../helpers/mountForm';

const ctx = (data: Record<string, any>) => dataConditionCtx(data);

describe('evalCondition', () => {
  it('boolean', () => {
    expect(evalCondition(true, ctx({}), false)).toBe(true);
    expect(evalCondition(false, ctx({}), true)).toBe(false);
  });

  it('expression string (no eval: a CSP-safe parser)', () => {
    expect(evalCondition("a === 'x'", ctx({ a: 'x' }), false)).toBe(true);
    expect(evalCondition("a === 'x'", ctx({ a: 'y' }), true)).toBe(false);
    expect(evalCondition("n > 3 && contains(tags, 'vue')", ctx({ n: 4, tags: ['vue'] }), false)).toBe(true);
  });

  it('rule map', () => {
    expect(evalCondition({ a: 'x' }, ctx({ a: 'x' }), false)).toBe(true);
    expect(evalCondition({ a: { value: 3, operator: 'greater_than' } }, ctx({ a: 2 }), true)).toBe(false);
    expect(evalCondition({ a: ['x', 'y'] }, ctx({ a: 'y' }), false)).toBe(true);
  });

  it('function of the form data', () => {
    expect(evalCondition((d: any) => d.a === 1, ctx({ a: 1 }), false)).toBe(true);
    expect(evalCondition((d: any) => d.a === 1, ctx({ a: 2 }), true)).toBe(false);
  });

  it('a throwing function counts as false', () => {
    expect(
      evalCondition(
        () => {
          throw new Error('x');
        },
        ctx({}),
        true
      )
    ).toBe(false);
  });

  it('no condition: the fallback', () => {
    expect(evalCondition(undefined, ctx({}), true)).toBe(true);
    expect(evalCondition(null, ctx({}), false)).toBe(false);
    expect(evalCondition('  ', ctx({}), true)).toBe(true);
  });

  it('isConditionForm tells data-dependent forms from booleans', () => {
    expect(isConditionForm("a === 'x'")).toBe(true);
    expect(isConditionForm({ a: 1 })).toBe(true);
    expect(isConditionForm(() => true)).toBe(true);
    expect(isConditionForm(true)).toBe(false);
    expect(isConditionForm(undefined)).toBe(false);
  });
});

describe('the documented `condition` key', () => {
  it('{ field, operator, value }', () => {
    expect(evalLegacyCondition({ field: 'a', operator: 'equals', value: 1 }, ctx({ a: 1 }))).toBe(true);
    expect(evalLegacyCondition({ field: 'a', operator: 'greater', value: 5 }, ctx({ a: 2 }))).toBe(false);
    expect(evalLegacyCondition({ field: 'a', operator: 'not_equals', value: 5 }, ctx({ a: 2 }))).toBe(true);
  });

  it('{ show, hide }', () => {
    expect(evalLegacyCondition({ show: 'a === 1' }, ctx({ a: 1 }))).toBe(true);
    expect(evalLegacyCondition({ show: 'a === 1' }, ctx({ a: 2 }))).toBe(false);
    expect(evalLegacyCondition({ hide: () => true }, ctx({}))).toBe(false);
    expect(evalLegacyCondition({ show: true, hide: 'b' }, ctx({ b: true }))).toBe(false);
  });

  it('no condition: shown', () => {
    expect(evalLegacyCondition(undefined, ctx({}))).toBe(true);
  });
});

describe('visibility in the rendered form', () => {
  const shown = (form: any, key: string) =>
    form
      .findAll('div.form-input-wrapper')
      .some((w: any) => w.find(`[id^="input_${key}_"]`).exists() && w.element.style.display !== 'none');

  it('`condition: { field, operator, value }` shows the field while it holds (it hid the field for good before)', async () => {
    const schema = [
      { type: 'text', key: 'a' },
      { type: 'text', key: 'b', condition: { field: 'a', operator: 'equals', value: 'x' } }
    ];
    const on = await mountForm(schema, { modelValue: { a: 'x' } });
    const off = await mountForm(schema, { modelValue: { a: 'y' } });

    expect(shown(on, 'b')).toBe(true);
    expect(shown(off, 'b')).toBe(false);
  });

  it('`visible` as a function', async () => {
    const schema = [
      { type: 'text', key: 'a' },
      { type: 'text', key: 'b', visible: (d: any) => d.a === 'x' }
    ];

    expect(shown(await mountForm(schema, { modelValue: { a: 'x' } }), 'b')).toBe(true);
    expect(shown(await mountForm(schema, { modelValue: { a: 'z' } }), 'b')).toBe(false);
  });

  it('`visible: false` and `hidden: true` hide the field', async () => {
    const form = await mountForm([
      { type: 'text', key: 'v', visible: false },
      { type: 'text', key: 'h', hidden: true },
      { type: 'text', key: 'ok' }
    ]);

    expect(shown(form, 'v')).toBe(false);
    expect(shown(form, 'h')).toBe(false);
    expect(shown(form, 'ok')).toBe(true);
  });
});

describe('resolveFieldFlag', () => {
  it('reads options before the top level, and answers false for no flag', () => {
    const input = { getOption: (key: string) => (({ disabled: 'n > 1' }) as any)[key] };

    expect(resolveFieldFlag(input, 'disabled', dataConditionCtx({ n: 2 }))).toBe(true);
    expect(resolveFieldFlag(input, 'readonly', dataConditionCtx({ n: 2 }))).toBe(false);
  });
});

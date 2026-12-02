// @vitest-environment jsdom
/**
 * GAP-3 rule contract: a parameter list is never split into bogus rules (U8c), an unknown rule is
 * never silent (U3), a form can carry its own rules and a field an inline function rule (U4).
 */
import { mount } from '@vue/test-utils';
import { describe, it, expect, afterEach, vi, beforeEach } from 'vitest';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';
import { parseRules } from '../../../../src/core/ruleParser';
import { waitFor } from '../../helpers/waitFor';
import { createValidationEngine, resetUnknownRuleWarnings } from '../../../../src/core/ValidationEngine';

const shape = (rules: any) => parseRules(rules).map(r => [r.name, r.params]);

async function settle(wrapper: any) {
  for (let i = 0; i < 4; i++) {
    await wrapper.vm.$nextTick();
    await new Promise(r => setTimeout(r, 5));
  }
}

describe('parseRules: parameters stay with their rule (U8c)', () => {
  it('keeps every parameter of between, required_if and in', () => {
    expect(shape('between:1,10')).toEqual([['between', ['1', '10']]]);
    expect(shape('required_if:a,x')).toEqual([['required_if', ['a', 'x']]]);
    expect(shape('in:a,b,c')).toEqual([['in', ['a', 'b', 'c']]]);
    expect(shape('required_if:is_photo_need,true')).toEqual([['required_if', ['is_photo_need', 'true']]]);
  });

  it('does the same inside a pipe-joined string', () => {
    expect(shape('required|between:1,10|in:a,b,c|email')).toEqual([
      ['required', []],
      ['between', ['1', '10']],
      ['in', ['a', 'b', 'c']],
      ['email', []]
    ]);
    expect(shape('required|required_if:a,x')).toEqual([
      ['required', []],
      ['required_if', ['a', 'x']]
    ]);
  });

  it('does the same inside an array of strings', () => {
    expect(shape(['required', 'between:1,10', 'in:a,b,c'])).toEqual([
      ['required', []],
      ['between', ['1', '10']],
      ['in', ['a', 'b', 'c']]
    ]);
  });

  it('still reads the server-side comma-joined list', () => {
    expect(shape('required,email')).toEqual([
      ['required', []],
      ['email', []]
    ]);
    expect(shape('required,required_if:a,x,email')).toEqual([
      ['required', []],
      ['required_if', ['a', 'x']],
      ['email', []]
    ]);
    expect(shape('required,between:1,10,email,min:3')).toEqual([
      ['required', []],
      ['between', ['1', '10']],
      ['email', []],
      ['min', ['3']]
    ]);
  });

  it('a rule name the caller knows ends the parameter list', () => {
    const rules = parseRules('in:a,b,phone', { isKnownRule: n => n === 'phone' });

    expect(rules.map(r => [r.name, r.params])).toEqual([
      ['in', ['a', 'b']],
      ['phone', []]
    ]);
  });
});

describe('unknown rules are not silent (U3)', () => {
  const unknownWarnings = () =>
    warn.mock.calls.map((c: any[]) => String(c[0])).filter((m: string) => m.includes('Unknown validation rule'));

  let warn: any;

  beforeEach(() => {
    resetUnknownRuleWarnings();
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    warn.mockClear();
  });

  afterEach(() => vi.restoreAllMocks());

  it("'warn' (default) passes the value and warns once per name", async () => {
    const engine = createValidationEngine();

    expect((await engine.validateValue('x', 'requred')).valid).toBe(true);
    expect((await engine.validateValue('y', 'requred')).valid).toBe(true);
    await engine.validateValue('y', 'other_typo');

    const messages = warn.mock.calls.map((c: any[]) => String(c[0]));

    expect(messages.filter((m: string) => m.includes('requred'))).toHaveLength(1);
    expect(messages.filter((m: string) => m.includes('other_typo'))).toHaveLength(1);
  });

  it("'error' makes the field invalid", async () => {
    const engine = createValidationEngine();

    engine.setUnknownRuleMode('error');

    const result = await engine.validateValue('x', 'requred');

    expect(result.valid).toBe(false);
    expect(result.errors).toEqual(['Unknown validation rule: requred']);
  });

  it("'ignore' stays silent", async () => {
    const engine = createValidationEngine();

    engine.setUnknownRuleMode('ignore');

    expect((await engine.validateValue('x', 'requred')).valid).toBe(true);
    expect(unknownWarnings()).toEqual([]);
  });

  it('a known rule never warns', async () => {
    const engine = createValidationEngine();

    await engine.validateValue('x', 'required|min:1');
    expect(unknownWarnings()).toEqual([]);
  });

  it('validation.unknownRule reaches the form', async () => {
    const wrapper: any = mount(EditFormInputs as any, {
      props: {
        schema: [{ type: 'text', key: 'a', label: 'A', rules: ['requred'] }],
        modelValue: { a: 'x' },
        options: { isFlatten: true },
        validation: { unknownRule: 'error' }
      },
      attachTo: document.body
    });

    await settle(wrapper);
    expect((await wrapper.vm.validate()).valid).toBe(false);
    expect(wrapper.vm.errors.a).toEqual(['Unknown validation rule: requred']);
    wrapper.unmount();
  });
});

describe('form rules and inline function rules (U4)', () => {
  let wrapper: any;

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount();
    }

    wrapper = null;
    vi.restoreAllMocks();
  });

  async function form(schema: any[], modelValue: any, props: Record<string, any> = {}) {
    wrapper = mount(EditFormInputs as any, {
      props: { schema, modelValue, options: { isFlatten: true }, ...props },
      attachTo: document.body
    });
    await settle(wrapper);

    return wrapper;
  }

  it('an inline function rule fails with its string and passes on true', async () => {
    const w = await form(
      [{ type: 'number', key: 'age', label: 'Age', rules: ['required', (v: any) => v >= 18 || 'Must be adult'] }],
      { age: 5 }
    );

    expect((await w.vm.validate()).valid).toBe(false);
    expect(w.vm.errors.age).toEqual(['Must be adult']);
    await w.vm.reset({ age: 30 });
    expect((await w.vm.validate()).valid).toBe(true);
  });

  it('an inline rule may be async and receives the form data in its context', async () => {
    const w = await form(
      [
        { type: 'text', key: 'a', label: 'A' },
        {
          type: 'text',
          key: 'b',
          label: 'B',
          rules: [async (v: any, ctx: any) => v === ctx.formData.a || 'Must equal a']
        }
      ],
      { a: '1', b: '2' }
    );

    expect((await w.vm.validate()).valid).toBe(false);
    expect(w.vm.errors.b).toEqual(['Must equal a']);
  });

  it('an inline function is not mistaken for a required rule', async () => {
    const w = await form([{ type: 'text', key: 'a', label: 'A', rules: [() => true] }], { a: '' });

    expect((await w.vm.validate()).valid).toBe(true);
  });

  it('the rules prop registers a rule for this form, by name, with params and a string result', async () => {
    const rules = {
      phone: (v: any) => /^\+?\d{7,15}$/.test(String(v)) || 'Invalid phone',
      multiple_of: (v: any, params: any[]) => Number(v) % Number(params[0]) === 0 || `Not a multiple of ${params[0]}`,
      slow: async () => true
    };
    const w = await form(
      [
        { type: 'text', key: 'tel', label: 'Tel', rules: 'required|phone|slow' },
        { type: 'text', key: 'n', label: 'N', rules: 'multiple_of:5' }
      ],
      { tel: 'abc', n: '7' },
      { rules }
    );

    expect((await w.vm.validate()).valid).toBe(false);
    expect(w.vm.errors.tel).toEqual(['Invalid phone']);
    expect(w.vm.errors.n).toEqual(['Not a multiple of 5']);
    await w.vm.reset({ tel: '+380501234567', n: '10' });
    expect((await w.vm.validate()).valid).toBe(true);
  });

  it('form rules do not leak to another form', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});

    const a = await form(
      [{ type: 'text', key: 'a', label: 'A', rules: 'nope' }],
      { a: 'x' },
      {
        rules: { nope: () => 'always fails' }
      }
    );

    expect((await a.vm.validate()).valid).toBe(false);

    const b: any = mount(EditFormInputs as any, {
      props: {
        schema: [{ type: 'text', key: 'a', label: 'A', rules: 'nope' }],
        modelValue: { a: 'x' },
        options: { isFlatten: true }
      },
      attachTo: document.body
    });

    await settle(b);
    expect((await b.vm.validate()).valid).toBe(true);
    b.unmount();
  });

  it('a nested form (List row) sees the form rules', async () => {
    const w = await form(
      [{ type: 'list', key: 'rows', label: 'Rows', inputs: [{ type: 'text', key: 'c', label: 'C', rules: 'nope' }] }],
      { rows: [{ c: 'x' }] },
      { rules: { nope: () => 'row fails' } }
    );

    // The List loads on first use, and its row forms register with this form after it.
    await waitFor(() => w.findComponent({ name: 'List' }).exists());
    await settle(w);

    expect((await w.vm.validate()).valid).toBe(false);
  });

  it('required_if:is_photo_need,true is a rule of its own, comma- or pipe-joined', async () => {
    for (const rules of [
      'required_if:is_photo_need,true',
      'required,required_if:is_photo_need,true',
      'required_if:is_photo_need,true|max:5'
    ]) {
      const on = await form(
        [
          { type: 'switch', key: 'is_photo_need', label: 'Photo needed' },
          { type: 'text', key: 'photo', label: 'Photo', rules }
        ],
        { is_photo_need: true, photo: '' }
      );

      expect((await on.vm.validate()).valid).toBe(false);
      expect(on.vm.errors.photo).toBeDefined();
      on.unmount();
      wrapper = null;

      const off = await form(
        [
          { type: 'switch', key: 'is_photo_need', label: 'Photo needed' },
          { type: 'text', key: 'photo', label: 'Photo', rules: rules.replace('required,', '') }
        ],
        { is_photo_need: false, photo: '' }
      );

      expect((await off.vm.validate()).valid).toBe(true);
      off.unmount();
      wrapper = null;
    }
  });
});

describe('BUILTIN_RULE_NAMES stays in step with the engine', () => {
  it('names every rule the engine registers', async () => {
    const { BUILTIN_RULE_NAMES } = await import('../../../../src/core/ruleParser');

    for (const name of createValidationEngine().getRules()) {
      expect(BUILTIN_RULE_NAMES.has(name), name).toBe(true);
    }
  });
});

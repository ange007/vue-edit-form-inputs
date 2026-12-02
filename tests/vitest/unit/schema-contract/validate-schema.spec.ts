// @vitest-environment jsdom
/**
 * `validateSchema`: what it catches, what it lets through, and the dev-mode warning of the form.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { validateSchema } from '../../../../src/schema/validateSchema';
import { mountForm } from '../../helpers/mountForm';

const codes = (schema: unknown, options?: any) =>
  validateSchema(schema, options).errors.map(e => `${e.code}@${e.path}`);

describe('validateSchema', () => {
  it('a good schema is valid and has no errors', () => {
    const result = validateSchema([
      { type: 'text', key: 'name', label: 'Name', rules: 'required|min:3', maxLength: 50 },
      { type: 'select', key: 'role', options: [{ value: 'a', label: 'A' }], searchable: true },
      {
        type: 'number',
        key: 'qty',
        min: 0,
        max: '10',
        visible: "role === 'a'",
        disabled: (d: any) => !d.name,
        required: { role: 'a' }
      },
      { type: 'section', key: 'extra', inputs: [{ type: 'text', key: 'city' }] }
    ]);

    expect(result).toEqual({ valid: true, errors: [] });
  });

  it('the schema must be an array', () => {
    expect(validateSchema({}).valid).toBe(false);
    expect(codes('x')).toEqual(['not-array@']);
    expect(codes([1, null])).toEqual(['not-object@[0]', 'not-object@[1]']);
  });

  it('unknown and missing types', () => {
    expect(codes([{ type: 'texxt', key: 'a' }])).toEqual(['unknown-type@[0].type']);
    expect(codes([{ key: 'a' }])).toEqual(['missing-type@[0].type']);
    expect(validateSchema([{ type: 'texxt', key: 'a' }]).errors[0].message).toBe('unknown type "texxt"');
  });

  it('a type the host added is known through options.types, an alias and a legacy identifier are fine', () => {
    expect(validateSchema([{ type: 'my-widget', key: 'w' }], { types: ['my-widget'] }).valid).toBe(true);
    expect(
      validateSchema([
        { type: 'string', key: 'a' },
        { identifier: 'text', key: 'b' }
      ]).valid
    ).toBe(true);
  });

  it('duplicate keys, also inside a structure; a list row has a key space of its own', () => {
    expect(
      codes([
        { type: 'text', key: 'a' },
        { type: 'text', key: 'a' }
      ])
    ).toEqual(['duplicate-key@[1].key']);
    expect(
      codes([
        { type: 'text', key: 'a' },
        { type: 'columns', items: [{ type: 'column', items: [{ type: 'text', key: 'a' }] }] }
      ])
    ).toEqual(['duplicate-key@[1].items[0].items[0].key']);
    expect(
      validateSchema([
        { type: 'text', key: 'a' },
        {
          type: 'list',
          key: 'rows',
          inputs: [
            { type: 'text', key: 'a' },
            { type: 'text', key: 'b' }
          ]
        }
      ]).valid
    ).toBe(true);
  });

  it('a key must be a string or a number', () => {
    expect(codes([{ type: 'text', key: {} }])).toEqual(['invalid-key@[0].key']);
  });

  it('malformed rules', () => {
    expect(codes([{ type: 'text', key: 'a', rules: ['required', 5] }])).toEqual(['malformed-rule@[0].rules[1]']);
    expect(codes([{ type: 'text', key: 'a', validation: [{ params: [1] }] }])).toEqual([
      'malformed-rule@[0].validation[0]'
    ]);
    expect(codes([{ type: 'text', key: 'a', rules: 42 }])).toEqual(['malformed-rule@[0].rules']);
    expect(codes([{ type: 'text', key: 'a', rules: [{ name: 'min', message: 3 }] }])).toEqual([
      'malformed-rule@[0].rules[0].message'
    ]);
    expect(
      validateSchema([{ type: 'text', key: 'a', rules: ['required', { name: 'min', params: [3] }, () => true] }]).valid
    ).toBe(true);
  });

  it('unknown rule names are reported when the rule list is given', () => {
    expect(codes([{ type: 'text', key: 'a', rules: 'required|nope:3' }], { rules: ['required', 'min'] })).toEqual([
      'unknown-rule@[0].rules'
    ]);
    expect(validateSchema([{ type: 'text', key: 'a', rules: 'required|nope:3' }]).valid).toBe(true);
  });

  it('options of the wrong shape', () => {
    expect(codes([{ type: 'text', key: 'a', options: [1, 2] }])).toEqual(['invalid-options@[0].options']);
    expect(codes([{ type: 'text', key: 'a', options: 'x' }])).toEqual(['invalid-options@[0].options']);
    expect(codes([{ type: 'select', key: 's', options: 'a,b' }])).toEqual(['invalid-options@[0].options']);
    expect(codes([{ type: 'select', key: 's', options: [{ label: 'no value' }] }])).toEqual([
      'invalid-items@[0].options[0]'
    ]);
    expect(codes([{ type: 'select', key: 's', items: [{ value: 1, label: [] }] }])).toEqual([
      'invalid-items@[0].items[0].label'
    ]);
    expect(codes([{ type: 'radio', key: 'r', items: 'x' }])).toEqual(['invalid-items@[0].items']);
    expect(
      validateSchema([
        { type: 'select', key: 's', items: { a: 'A' } },
        { type: 'select', key: 't', items: ['x', 2] }
      ]).valid
    ).toBe(true);
  });

  it('a key of a type with a value of the wrong JSON type, at the top level and in options', () => {
    expect(codes([{ type: 'number', key: 'n', min: 'abc' }])).toEqual(['wrong-type@[0].min']);
    expect(codes([{ type: 'text', key: 't', options: { maxLength: [] } }])).toEqual([
      'wrong-type@[0].options.maxLength'
    ]);
    expect(codes([{ type: 'select', key: 's', searchable: 'yes' }])).toEqual(['wrong-type@[0].searchable']);
  });

  it('conditions: a form that does not parse, or is not a condition', () => {
    expect(codes([{ type: 'text', key: 'a', visible: 'a === ' }])).toEqual(['invalid-condition@[0].visible']);
    expect(codes([{ type: 'text', key: 'a', disabled: 5 }])).toEqual(['invalid-condition@[0].disabled']);
    expect(codes([{ type: 'text', key: 'a', required: [1] }])).toEqual(['invalid-condition@[0].required']);
  });

  it('a custom field needs a component', () => {
    expect(codes([{ type: 'custom', key: 'c' }])).toEqual(['missing-component@[0].component']);
    expect(validateSchema([{ type: 'custom', key: 'c', component: {} }]).valid).toBe(true);
  });

  it('multi_lang: only text content and links/contacts are translated (the allow-list), the rest is reported', () => {
    const flagged = (type: string, extra: any = {}) => ({ type, key: 'f', options: { multi_lang: true }, ...extra });

    for (const type of [
      'text',
      'textarea',
      'rich-text',
      'editor',
      'url',
      'email',
      'tel',
      'search',
      'tags',
      'rich_text'
    ]) {
      expect(codes([flagged(type)]), type).toEqual([]);
    }

    for (const type of [
      'color',
      'gradient',
      'color-palette',
      'number',
      'spin-number',
      'range',
      'select',
      'combobox',
      'checkbox',
      'switch',
      'radio',
      'checkbox-group',
      'button-toggle-group',
      'date',
      'time',
      'date-time',
      'date-range',
      'code',
      'file',
      'image',
      'map',
      'hidden',
      'button',
      'password',
      'section'
    ]) {
      expect(codes([flagged(type, type === 'section' ? { inputs: [] } : {})]), type).toEqual([
        'unsupported-multi-lang@[0].options.multi_lang'
      ]);
    }

    expect(codes([{ type: 'number', key: 'n', multiLang: true }])).toEqual(['unsupported-multi-lang@[0].multiLang']);
    expect(codes([flagged('select', { options: { multiLang: true } })])).toEqual([
      'unsupported-multi-lang@[0].options.multiLang'
    ]);
    expect(codes([{ type: 'number', key: 'n', options: { multi_lang: false } }])).toEqual([]);
    expect(validateSchema([flagged('color')]).errors[0].message).toBe(
      'a color field cannot be multi_lang (only text content and links/contacts are translated)'
    );
  });

  it('keys no type declares are not reported (servers and plugins add their own)', () => {
    expect(validateSchema([{ type: 'text', key: 'a', data_urls: {}, somethingCustom: 1 }]).valid).toBe(true);
  });

  it('never throws, never mutates', () => {
    const schema: any[] = [{ type: 'select', key: 's', options: [{ value: 1 }] }];
    const copy = JSON.stringify(schema);

    expect(() => validateSchema(schema)).not.toThrow();
    expect(() => validateSchema(undefined)).not.toThrow();
    expect(JSON.stringify(schema)).toBe(copy);
  });
});

describe('the dev-mode warning of the form', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('warns once with the list of problems when the schema is invalid', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    warn.mockClear();

    await mountForm([
      { type: 'texxt', key: 'a' },
      { type: 'text', key: 'a', rules: [1] }
    ]);

    const calls = warn.mock.calls.filter(c => String(c[0]).includes('The schema has'));

    expect(calls).toHaveLength(1);
    expect(String(calls[0][0])).toContain('[0].type: unknown type "texxt"');
    expect(String(calls[0][0])).toContain('[1].key: duplicate key "a"');
  });

  it('stays quiet for a valid schema', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    warn.mockClear();

    await mountForm([
      { type: 'text', key: 'a' },
      { type: 'select', key: 's', options: [{ value: 1, label: 'x' }] }
    ]);

    expect(warn.mock.calls.filter(c => String(c[0]).includes('The schema has'))).toHaveLength(0);
  });

  it('does not warn about the types a plugin registered', async () => {
    const { pluginRegistry } = await import('../../../../src/core/PluginRegistry');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    warn.mockClear();

    pluginRegistry.register({ type: 'x-widget', component: { template: '<i/>' } } as any);

    try {
      await mountForm([{ type: 'x-widget', key: 'w' }]);
    } finally {
      pluginRegistry.unregister('x-widget');
    }

    expect(warn.mock.calls.filter(c => String(c[0]).includes('The schema has'))).toHaveLength(0);
  });
});

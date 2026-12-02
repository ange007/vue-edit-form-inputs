import { describe, it, expect } from 'vitest';
import { InputBuilder } from '../../../../src/builders/InputBuilder';

describe('InputBuilder', () => {
  describe('static factories', () => {
    it('text() creates text input with key', () => {
      const schema = InputBuilder.text('username').toSchema();
      expect(schema.type).toBe('text');
      expect(schema.key).toBe('username');
    });

    it('email() creates email type', () => {
      expect(InputBuilder.email('e').toSchema().type).toBe('email');
    });

    it('select() creates select type', () => {
      expect(InputBuilder.select('s').toSchema().type).toBe('select');
    });

    it('checkbox() creates checkbox type', () => {
      expect(InputBuilder.checkbox('c').toSchema().type).toBe('checkbox');
    });

    it('number() creates number type', () => {
      expect(InputBuilder.number('n').toSchema().type).toBe('number');
    });

    it('textarea() creates textarea type', () => {
      expect(InputBuilder.textarea('t').toSchema().type).toBe('textarea');
    });

    it('password() creates password type', () => {
      expect(InputBuilder.password('p').toSchema().type).toBe('password');
    });

    it('range() creates range type', () => {
      expect(InputBuilder.range('r').toSchema().type).toBe('range');
    });

    it('date() creates date type', () => {
      expect(InputBuilder.date('d').toSchema().type).toBe('date');
    });

    it('datetime() creates datetime type', () => {
      expect(InputBuilder.datetime('dt').toSchema().type).toBe('datetime');
    });

    it('static factories work without explicit key', () => {
      const schema = InputBuilder.text().toSchema();
      expect(schema.type).toBe('text');
      expect(schema.key).toBeFalsy();
    });
  });

  describe('chainable setters', () => {
    it('setLabel returns chainable instance', () => {
      const result = InputBuilder.text('x').setLabel('Label');
      expect(result).toBeDefined();
      expect(result.toSchema().label).toBe('Label');
    });

    it('setValue stores value', () => {
      expect(InputBuilder.text('x').setValue('hello').toSchema().value).toBe('hello');
    });

    it('setOptions accepts plain object', () => {
      const schema = InputBuilder.select('s').setOptions({ size: 'lg' }).toSchema();
      expect(schema.options).toEqual({ size: 'lg' });
    });

    it('setOption merges keys onto options object', () => {
      const schema = InputBuilder.text('x').setOption('placeholder', 'Type here').setOption('size', 'sm').toSchema();
      expect((schema.options as any).placeholder).toBe('Type here');
      expect((schema.options as any).size).toBe('sm');
    });

    it('setRules stores rule array', () => {
      const schema = InputBuilder.text('x').setRules(['required', 'email']).toSchema();
      expect(schema.rules).toEqual(['required', 'email']);
    });

    it('addRule appends rule', () => {
      const schema = InputBuilder.text('x').addRule('required').addRule('email').toSchema();
      expect(schema.rules).toEqual(['required', 'email']);
    });

    it('setMinLength / setMaxLength on text input', () => {
      const schema = InputBuilder.text('x').setMinLength(3).setMaxLength(10).toSchema();
      const opts = schema.options as Record<string, any>;
      expect(opts.minLength ?? opts.min_length ?? schema.attributes?.minlength).toBe(3);
      expect(opts.maxLength ?? opts.max_length ?? schema.attributes?.maxlength).toBe(10);
    });

    it('setMin / setMax on number input', () => {
      const schema = InputBuilder.number('n').setMin(0).setMax(100).toSchema();
      const opts = schema.options as Record<string, any>;
      expect(opts.min ?? schema.attributes?.min).toBe(0);
      expect(opts.max ?? schema.attributes?.max).toBe(100);
    });

    it('setPlaceholder works', () => {
      const schema = InputBuilder.text('x').setPlaceholder('Type...').toSchema();
      const opts = schema.options as Record<string, any>;
      expect(schema.placeholder ?? opts.placeholder).toBe('Type...');
    });

    it('setItems on select stores items', () => {
      const items = [
        { value: 'a', label: 'A' },
        { value: 'b', label: 'B' }
      ];
      const schema = InputBuilder.select('s').setItems(items).toSchema();
      const opts = schema.options as Record<string, any>;
      expect(opts.items ?? schema.items).toEqual(items);
    });

    it('setMultiple on select', () => {
      const schema = InputBuilder.select('s').setMultiple(true).toSchema();
      const opts = schema.options as Record<string, any>;
      expect(opts.multiple).toBe(true);
    });
  });

  describe('toSchema vs toObject', () => {
    it('toObject is alias of toSchema (backward compat)', () => {
      const a = InputBuilder.text('x').setLabel('L').toSchema();
      const b = InputBuilder.text('x').setLabel('L').toObject();
      expect(b).toEqual(a);
    });

    it('toSchema returns a fresh deep copy each call', () => {
      const builder = InputBuilder.text('x').setLabel('L');
      const a = builder.toSchema();
      const b = builder.toSchema();
      expect(a).toEqual(b);
      expect(a).not.toBe(b);
    });
  });
});

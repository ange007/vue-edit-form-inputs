// @vitest-environment jsdom
/**
 * GAP-1 (probes U1, U2): what the TypeScript schema types promise works at runtime.
 *  U1  `options: [...]` of a select-like field renders its choices (0 before).
 *  U2  the keys a type declares at the top level (`min`, `max`, `step`, `maxLength` ...) reach the input.
 */
import { describe, it, expect } from 'vitest';
import { mountForm } from '../../helpers/mountForm';

const CHOICES = [
  { value: 'a', label: 'One' },
  { value: 'b', label: 'Two' }
];

describe('U1 - options as the list of choices', () => {
  it('select: options and items render the same choices', async () => {
    const withOptions = await mountForm([{ type: 'select', key: 's', options: CHOICES }]);
    const withItems = await mountForm([{ type: 'select', key: 's', items: CHOICES }]);

    expect(withItems.findAll('option').map((o: any) => o.text())).toEqual(['One', 'Two']);
    expect(withOptions.findAll('option').map((o: any) => o.text())).toEqual(['One', 'Two']);
  });

  it('radio, checkbox-group and combobox take options as their choices too', async () => {
    const radio = await mountForm([{ type: 'radio', key: 'r', options: CHOICES }]);
    const group = await mountForm([{ type: 'checkbox-group', key: 'g', options: CHOICES }]);
    const combo = await mountForm([{ type: 'combobox', key: 'c', options: CHOICES }]);

    expect(radio.findAll('input[type=radio]')).toHaveLength(2);
    expect(group.findAll('input[type=checkbox]')).toHaveLength(2);
    expect(combo.text()).toContain('One');
    expect(combo.text()).toContain('Two');
  });

  it('options as the bag still configures the component while items holds the choices', async () => {
    const form = await mountForm([{ type: 'select', key: 's', items: CHOICES, options: { noOptionsText: 'Nothing' } }]);

    expect(form.findAll('option').map((o: any) => o.text())).toEqual(['One', 'Two']);
  });
});

describe('U2 - top-level keys of the type reach the input', () => {
  it('number: min, max and step', async () => {
    const form = await mountForm([{ type: 'number', key: 'n', min: 0, max: 10, step: 2 }]);
    const input = form.find('input[type=number]');

    expect(input.attributes('min')).toBe('0');
    expect(input.attributes('max')).toBe('10');
    expect(input.attributes('step')).toBe('2');
  });

  it('the same keys inside options keep working, and options wins over the top level', async () => {
    const form = await mountForm([{ type: 'number', key: 'n', min: 5, options: { min: 1, max: 9 } }]);
    const input = form.find('input[type=number]');

    expect(input.attributes('min')).toBe('1');
    expect(input.attributes('max')).toBe('9');
  });

  it('text: maxLength reaches the control', async () => {
    const form = await mountForm([{ type: 'text', key: 't', maxLength: 5 }]);

    expect(form.find('input[type=text]').attributes('maxlength')).toBe('5');
  });

  it('textarea: rows', async () => {
    const form = await mountForm([{ type: 'textarea', key: 'x', rows: 7 }]);

    expect(form.find('textarea').attributes('rows')).toBe('7');
  });

  it('range: min, max and step', async () => {
    const form = await mountForm([{ type: 'range', key: 'r', min: 2, max: 8, step: 2 }]);
    const input = form.find('input[type=range]');

    expect(input.attributes('min')).toBe('2');
    expect(input.attributes('max')).toBe('8');
  });
});

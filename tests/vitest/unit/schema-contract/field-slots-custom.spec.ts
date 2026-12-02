// @vitest-environment jsdom
/**
 * GAP-10 (probe U11): per-field slots (`#field-<key>`, `#field-<type>`) so a host draws any field, and
 * the `custom` type that renders its `component` with the field contract.
 */
import { describe, it, expect } from 'vitest';
import { defineComponent, h } from 'vue';
import { mountForm } from '../../helpers/mountForm';

const tick = () => new Promise(r => setTimeout(r, 20));

/** A host field: shows the value, reports a change with update:modelValue, shows what it was given. */
const MyField = defineComponent({
  name: 'MyField',
  props: {
    modelValue: { type: null, default: '' },
    id: { type: String, default: '' },
    label: { type: String, default: '' },
    placeholder: { type: String, default: '' },
    required: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    errorMessage: { type: String, default: '' },
    errorId: { type: String, default: '' },
    unit: { type: String, default: '' }
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () =>
      h(
        'div',
        {
          class: 'my-field',
          'data-id': props.id,
          'data-label': props.label,
          'data-unit': props.unit,
          'data-required': String(props.required)
        },
        [
          h('span', { class: 'shown' }, String(props.modelValue)),
          h('button', { class: 'bump', onClick: () => emit('update:modelValue', props.modelValue + '!') })
        ]
      );
  }
});

describe('U11 - the custom type renders its component', () => {
  it('a component object: the field contract arrives as props, the value shows, a change is a model update', async () => {
    const form = await mountForm(
      [{ type: 'custom', key: 'c', label: 'Mine', component: MyField, required: true, props: { unit: 'kg' } }],
      { modelValue: { c: 'v' } }
    );
    const field = form.find('.my-field');

    expect(field.exists()).toBe(true);
    expect(field.find('.shown').text()).toBe('v');
    expect(field.attributes('data-label')).toBe('Mine');
    expect(field.attributes('data-unit')).toBe('kg');
    expect(field.attributes('data-required')).toBe('true');
    expect(field.attributes('data-id')).toMatch(/^input_c_0/);

    await field.find('.bump').trigger('click');
    await tick();

    const emitted = form.emitted('update:modelValue')!;

    expect(emitted[emitted.length - 1][0]).toEqual({ c: 'v!' });
    expect(form.find('.shown').text()).toBe('v!');
  });

  it('a component by name from the `components` prop', async () => {
    const form = await mountForm([{ type: 'custom', key: 'c', component: 'my-field' }], {
      components: { 'my-field': MyField },
      modelValue: { c: 'n' }
    });

    expect(form.find('.my-field .shown').text()).toBe('n');
  });

  it('schema events become listeners', async () => {
    const seen: any[] = [];
    const Emitter = defineComponent({
      emits: ['ping'],
      setup(_p, { emit }) {
        return () => h('button', { class: 'ping', onClick: () => emit('ping', 7) });
      }
    });
    const form = await mountForm([
      { type: 'custom', key: 'c', component: Emitter, events: { ping: (n: number) => seen.push(n) } }
    ]);

    await form.find('.ping').trigger('click');
    expect(seen).toEqual([7]);
  });

  it('validation works for the custom field, and it shows its error', async () => {
    const form = await mountForm([{ type: 'custom', key: 'c', component: MyField, rules: 'required' }], {
      modelValue: { c: '' }
    });
    const result = await form.vm.validate();

    expect(result.valid).toBe(false);
    expect(Object.keys(result.errors)).toEqual(['c']);
    await tick();
    expect(form.find('.efi-feedback').exists()).toBe(true);
    expect(form.vm.fieldMeta.c.valid).toBe(false);
  });

  it('a custom type is not an unknown type', async () => {
    const form = await mountForm([{ type: 'custom', key: 'c', component: MyField }]);

    expect(form.find('.my-field').exists()).toBe(true);
  });
});

describe('field slots', () => {
  const SCHEMA = [
    { type: 'text', key: 'a', label: 'A', rules: 'required' },
    { type: 'number', key: 'n', label: 'N' }
  ];

  it('#field-<key> replaces the control, with { field, value, update, errors }', async () => {
    let scope: any = null;
    const form = await mountForm(
      SCHEMA,
      { modelValue: { a: 'hello' } },
      {
        'field-a': (s: any) => {
          scope = s;

          return h('button', { class: 'mine', onClick: () => s.update('changed') }, `mine:${s.value}`);
        }
      }
    );

    expect(form.find('.mine').text()).toBe('mine:hello');
    expect(form.find('input[id^="input_a_"]').exists()).toBe(false);
    expect(form.find('input[id^="input_n_"]').exists()).toBe(true);
    expect(scope.field.key).toBe('a');
    expect(scope.field.type).toBe('text');
    expect(scope.errors).toEqual([]);

    await form.find('.mine').trigger('click');
    await tick();

    const emitted = form.emitted('update:modelValue')!;

    expect(emitted[emitted.length - 1][0]).toEqual({ a: 'changed' });
    expect(form.find('.mine').text()).toBe('mine:changed');
  });

  it('#field-<type> draws every field of the type', async () => {
    const form = await mountForm(
      [
        { type: 'text', key: 'a' },
        { type: 'text', key: 'b' },
        { type: 'number', key: 'n' }
      ],
      {},
      { 'field-text': (s: any) => h('i', { class: 'by-type' }, s.field.key) }
    );

    expect(form.findAll('.by-type').map((w: any) => w.text())).toEqual(['a', 'b']);
    expect(form.find('input[id^="input_n_"]').exists()).toBe(true);
  });

  it('the key slot wins over the type slot', async () => {
    const form = await mountForm(
      [
        { type: 'text', key: 'a' },
        { type: 'text', key: 'b' }
      ],
      {},
      { 'field-a': () => h('i', { class: 'by-key' }, 'k'), 'field-text': () => h('i', { class: 'by-type' }, 't') }
    );

    expect(form.findAll('.by-key')).toHaveLength(1);
    expect(form.findAll('.by-type')).toHaveLength(1);
  });

  it('errors reach the slot, and validation / fieldMeta of the field work', async () => {
    let scope: any = null;
    const form = await mountForm(
      SCHEMA,
      { modelValue: { a: '' } },
      {
        'field-a': (s: any) => {
          scope = s;

          return h('i', { class: 'mine' }, s.errors.join('|'));
        }
      }
    );

    const result = await form.vm.validate();

    expect(result.valid).toBe(false);
    await tick();
    expect(scope.errors.length).toBe(1);
    expect(form.find('.mine').text()).toBe(scope.errors[0]);
    expect(form.vm.fieldMeta.a.valid).toBe(false);
  });

  it('the label, the required marker and the description stay around the slot', async () => {
    const form = await mountForm(
      [{ type: 'text', key: 'a', label: 'Name', description: 'Help me', required: true }],
      {},
      { 'field-a': () => h('i', { class: 'mine' }, 'x') }
    );

    expect(form.find('label').text()).toContain('Name');
    expect(form.find('.efi-required').exists()).toBe(true);
    expect(form.find('.efi-description').text()).toBe('Help me');
  });

  it('a field inside a Section is drawn by the slot of the host too', async () => {
    const form = await mountForm(
      [{ type: 'section', key: 'extra', label: 'Extra', inputs: [{ type: 'text', key: 'city', label: 'City' }] }],
      { modelValue: { city: 'Kyiv' } },
      { 'field-city': (s: any) => h('i', { class: 'mine' }, s.value) }
    );

    expect(form.find('.mine').text()).toBe('Kyiv');
    expect(form.find('input[id^="input_city_"]').exists()).toBe(false);
  });

  it('a slot for a structure draws the whole structure', async () => {
    const form = await mountForm(
      [{ type: 'section', key: 'extra', inputs: [{ type: 'text', key: 'city' }] }],
      {},
      { 'field-section': () => h('i', { class: 'mine' }, 'whole') }
    );

    expect(form.find('.mine').text()).toBe('whole');
    expect(form.find('input[id^="input_city_"]').exists()).toBe(false);
  });

  it('without slots nothing changes', async () => {
    const form = await mountForm(SCHEMA);

    expect(form.find('input[id^="input_a_"]').exists()).toBe(true);
    expect(form.find('input[id^="input_n_"]').exists()).toBe(true);
  });
});

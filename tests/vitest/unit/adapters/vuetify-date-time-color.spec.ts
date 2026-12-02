import { describe, it, expect, beforeAll } from 'vitest';
import { mount } from '@vue/test-utils';
import { makeVuetify, warmVuetify } from '../../helpers/vuetify';
import DateAdapter from '../../../../src/components/inputs/date/adapters/vuetify3.vue';
import TimeAdapter from '../../../../src/components/inputs/time/adapters/vuetify3.vue';
import ColorAdapter from '../../../../src/components/inputs/color/adapters/vuetify3.vue';

beforeAll(warmVuetify, 120000);

const mountAdapter = (component: any, props: Record<string, any>) =>
  mount(component, { props, global: { plugins: [makeVuetify()] } });

const shown = (wrapper: any) => (wrapper.find('input').element as HTMLInputElement).value;

describe('vuetify3 date: a datetime model fills the native date control', () => {
  it.each([
    ['2026-12-01', '2026-12-01'],
    ['2026-12-01 10:00:00', '2026-12-01'],
    ['2026-12-01T10:00:00Z', '2026-12-01'],
    ['', '']
  ])('%s -> %s', (model, expected) => {
    const wrapper = mountAdapter(DateAdapter, { modelValue: model });

    expect(shown(wrapper)).toBe(expected);
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('emits the control value (YYYY-MM-DD) when the user edits, like the other adapters', async () => {
    const wrapper = mountAdapter(DateAdapter, { modelValue: '2026-12-01 10:00:00' });

    await wrapper.find('input').setValue('2026-12-05');

    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['2026-12-05']);
  });

  it('a month field shows the month part', () => {
    const wrapper = mountAdapter(DateAdapter, { modelValue: '2026-12-01', type: 'month' });

    expect(shown(wrapper)).toBe('2026-12');
  });
});

describe('vuetify3 time: a datetime model fills the native time control', () => {
  it.each([
    ['10:30', '10:30'],
    ['10:30:15', '10:30'],
    ['2026-12-01 10:00:00', '10:00'],
    ['2026-12-01T10:45:00Z', '10:45']
  ])('%s -> %s', (model, expected) => {
    const wrapper = mountAdapter(TimeAdapter, { modelValue: model });

    expect(shown(wrapper)).toBe(expected);
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('keeps the seconds when the step asks for them', () => {
    const wrapper = mountAdapter(TimeAdapter, { modelValue: '2026-12-01 10:00:20', step: 1 });

    expect(shown(wrapper)).toBe('10:00:20');
  });

  it('emits the control value (HH:MM) when the user edits', async () => {
    const wrapper = mountAdapter(TimeAdapter, { modelValue: '2026-12-01 10:00:00' });

    await wrapper.find('input').setValue('11:15');

    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['11:15']);
  });
});

describe('vuetify3 color', () => {
  const swatchOf = (w: any) => (w.find('.efi-color-v__swatch').element as HTMLElement).style.backgroundColor;

  it.each(['#abc', '#aabbcc', '#11223344'])('draws %s as a colour, not black', value => {
    const wrapper = mountAdapter(ColorAdapter, { modelValue: value });

    expect(swatchOf(wrapper)).not.toBe('');
    expect(swatchOf(wrapper)).not.toBe('rgb(0, 0, 0)');
  });

  it('draws no colour for an empty value', () => {
    const wrapper = mountAdapter(ColorAdapter, { modelValue: '' });

    expect(swatchOf(wrapper)).toBe('transparent');
  });

  it('emits an empty value when the field is emptied and not required', async () => {
    const wrapper = mountAdapter(ColorAdapter, { modelValue: '#112233' });

    await wrapper.find('input').setValue('');

    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['']);
  });

  it('keeps the value when the field is emptied and required', async () => {
    const wrapper = mountAdapter(ColorAdapter, { modelValue: '#112233', required: true });

    await wrapper.find('input').setValue('');

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('takes a complete 3 / 8 digit hex and ignores a half-typed one', async () => {
    const wrapper = mountAdapter(ColorAdapter, { modelValue: '#112233' });
    const input = wrapper.find('input');

    await input.setValue('#12');
    await input.setValue('#abc');
    await input.setValue('#11223344');

    expect(wrapper.emitted('update:modelValue')!.map(e => e[0])).toEqual(['#abc', '#11223344']);
  });
});

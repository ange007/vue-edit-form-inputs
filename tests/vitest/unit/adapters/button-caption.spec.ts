/**
 * The `button` field shows its caption on every adapter: `text` (a top-level schema key, or `options.text`),
 * else the field's `label`. A click emits `update:modelValue` with `true` (the model value of a pressed button).
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { makeVuetify, warmVuetify } from '../../helpers/vuetify';
import { mountForm } from '../../helpers/mountForm';
import '../../../../src/entries/adapters/vuetify3';
import '../../../../src/entries/adapters/tailwind';
import '../../../../src/entries/adapters/bootstrap-vue3';

beforeAll(warmVuetify, 120000);

const mountButton = async (adapter: string, field: any) => {
  const wrapper: any = await mountForm(
    [{ type: 'button', key: 'b', ...field }],
    { modelValue: {}, uiAdapter: adapter },
    undefined,
    adapter === 'vuetify3' ? { plugins: [makeVuetify()] } : undefined
  );

  await new Promise(resolve => setTimeout(resolve, 100));

  return wrapper;
};

const caption = (wrapper: any) => (wrapper.element.querySelector('button') as HTMLElement).textContent!.trim();

describe.each(['native', 'bootstrap3', 'tailwind', 'vuetify3'])('%s: the button field', adapter => {
  it('shows `text` as its caption', async () => {
    const wrapper = await mountButton(adapter, { label: 'button', text: 'A button field' });

    expect(caption(wrapper)).toBe('A button field');
    wrapper.unmount();
  });

  it('shows `options.text` as its caption', async () => {
    const wrapper = await mountButton(adapter, { label: 'button', options: { text: 'From options' } });

    expect(caption(wrapper)).toBe('From options');
    wrapper.unmount();
  });

  it('falls back to the label without a text', async () => {
    const wrapper = await mountButton(adapter, { label: 'Only a label' });

    expect(caption(wrapper)).toBe('Only a label');
    wrapper.unmount();
  });

  it('a click emits the model value true', async () => {
    const wrapper = await mountButton(adapter, { label: 'button', text: 'Go' });

    (wrapper.element.querySelector('button') as HTMLElement).click();
    await new Promise(resolve => setTimeout(resolve, 30));
    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toEqual({ b: true });
    wrapper.unmount();
  });
});

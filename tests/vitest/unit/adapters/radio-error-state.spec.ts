/**
 * A radio with a failing rule carries the error state on its controls, under every adapter.
 * The visible message stays single: the form shell's `.efi-feedback` owns it (efi-34).
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { makeVuetify, warmVuetify } from '../../helpers/vuetify';
import { mountForm } from '../../helpers/mountForm';
import '../../../../src/entries/adapters/vuetify3';
import '../../../../src/entries/adapters/tailwind';
import '../../../../src/entries/adapters/bootstrap-vue3';

beforeAll(warmVuetify, 120000);

const field = {
  type: 'radio',
  key: 'size',
  label: 'Size',
  rules: 'required',
  items: [
    { value: 'a', label: 'Alpha' },
    { value: 'b', text: 'Beta' }
  ]
};

const run = async (adapter: string) => {
  const wrapper: any = await mountForm(
    [field],
    { modelValue: {}, uiAdapter: adapter },
    undefined,
    adapter === 'vuetify3' ? { plugins: [makeVuetify()] } : undefined
  );

  for (let i = 0; i < 200 && !wrapper.find('input[type="radio"]').exists(); i++) {
    await new Promise(resolve => setTimeout(resolve, 20));
  }

  const result = await wrapper.vm.validate();

  for (let i = 0; i < 5; i++) {
    await wrapper.vm.$nextTick();
    await new Promise(resolve => setTimeout(resolve, 10));
  }

  return { wrapper, result, root: wrapper.element as HTMLElement };
};

const radios = (root: HTMLElement) => Array.from(root.querySelectorAll<HTMLInputElement>('input[type="radio"]'));

describe('radio error state', () => {
  it.each(['native', 'tailwind'])('%s: every radio is aria-invalid, one visible message', async adapter => {
    const { wrapper, result, root } = await run(adapter);

    expect(result.valid).toBe(false);
    expect(radios(root)).toHaveLength(2);
    radios(root).forEach(r => expect(r.getAttribute('aria-invalid')).toBe('true'));
    expect(root.querySelectorAll('.efi-feedback')).toHaveLength(1);
    wrapper.unmount();
  });

  it('tailwind: the radios have the red border', async () => {
    const { wrapper, root } = await run('tailwind');

    radios(root).forEach(r => {
      expect(r.classList.contains('border-[color:var(--efi-color-danger,#dc3545)]')).toBe(true);
      expect(r.classList.contains('border-gray-300')).toBe(false);
    });
    wrapper.unmount();
  });

  it('bootstrap3: the radios are is-invalid', async () => {
    const { wrapper, root } = await run('bootstrap3');

    expect(radios(root)).toHaveLength(2);
    radios(root).forEach(r => expect(r.classList.contains('is-invalid')).toBe(true));
    expect(root.querySelectorAll('.efi-feedback')).toHaveLength(1);
    wrapper.unmount();
  });

  it('vuetify3: the group is in the error state', async () => {
    const { wrapper, root } = await run('vuetify3');

    expect(root.querySelector('.v-input--error')).not.toBeNull();
    expect(root.querySelectorAll('.efi-feedback')).toHaveLength(1);
    wrapper.unmount();
  });

  it.each(['native', 'tailwind', 'bootstrap3', 'vuetify3'])('%s: a valid radio has no error state', async adapter => {
    const wrapper: any = await mountForm(
      [field],
      { modelValue: { size: 'a' }, uiAdapter: adapter },
      undefined,
      adapter === 'vuetify3' ? { plugins: [makeVuetify()] } : undefined
    );

    for (let i = 0; i < 200 && !wrapper.find('input[type="radio"]').exists(); i++) {
      await new Promise(resolve => setTimeout(resolve, 20));
    }
    await wrapper.vm.validate();
    expect(wrapper.element.querySelector('[aria-invalid="true"], .is-invalid, .v-input--error')).toBeNull();
    wrapper.unmount();
  });
});

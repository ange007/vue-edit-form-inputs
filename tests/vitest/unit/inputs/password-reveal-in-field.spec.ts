import { describe, it, expect, beforeAll } from 'vitest';
import { mount } from '@vue/test-utils';
import { mountInput } from '../../helpers/mountInput';
import { makeVuetify, warmVuetify } from '../../helpers/vuetify';
import TextInput from '../../../../src/components/inputs/text/index.vue';
import '../../../../src/entries/adapters/vuetify3';
import '../../../../src/entries/adapters/bootstrap-vue3';
import '../../../../src/entries/adapters/tailwind';

beforeAll(warmVuetify, 120000);

const settle = () => new Promise(resolve => setTimeout(resolve, 100));

// Vuetify renders asynchronously: poll for the expected state instead of a fixed delay (flaky under load)
async function waitFor(check: () => boolean, timeout = 3000): Promise<void> {
  const start = Date.now();

  while (!check() && Date.now() - start < timeout) {
    await new Promise(resolve => setTimeout(resolve, 20));
  }
}

describe('password reveal: disabled and readonly', () => {
  it('the reveal button is disabled with the field', () => {
    const wrapper = mountInput(TextInput, { type: 'password', modelValue: '', disabled: true });

    expect(wrapper.find('button').attributes('disabled')).toBeDefined();
  });

  it('a readonly password can still be revealed', async () => {
    const wrapper = mountInput(TextInput, { type: 'password', modelValue: 'x', readonly: true });
    const button = wrapper.find('button');

    expect(button.attributes('disabled')).toBeUndefined();
    await button.trigger('click');
    expect(wrapper.find('input').attributes('type')).toBe('text');
  });
});

describe('password reveal: inside the field', () => {
  it('native: the button is the append of the input group and toggles the type', async () => {
    const wrapper = mountInput(TextInput, { type: 'password', modelValue: 'x' });
    const group = wrapper.find('.efi-reveal-group');

    expect(group.exists()).toBe(true);
    expect(group.find('input').exists()).toBe(true);
    expect(group.find('button').attributes('aria-controls')).toBe(group.find('input').attributes('id'));
    expect(wrapper.find('.efi-password-group').exists()).toBe(false);

    await group.find('button').trigger('click');
    expect(wrapper.find('input').attributes('type')).toBe('text');
  });

  it('tailwind: the input and the button share one group', async () => {
    const wrapper = mountInput(TextInput, { type: 'password', modelValue: 'x', adapter: 'tailwind' });

    await settle();
    expect(wrapper.find('.efi-input-group input').exists()).toBe(true);
    expect(wrapper.find('.efi-input-group button.efi-password-reveal').exists()).toBe(true);
    expect(wrapper.find('.efi-password-group').exists()).toBe(false);
    await wrapper.find('button').trigger('click');
    expect(wrapper.find('input').attributes('type')).toBe('text');
  });

  it('bootstrap: the button is in the input group append', async () => {
    const wrapper = mountInput(TextInput, { type: 'password', modelValue: 'x', adapter: 'bootstrap-vue3' });

    await settle();
    expect(wrapper.find('.input-group button.efi-password-reveal').exists()).toBe(true);
    expect(wrapper.find('.efi-password-group').exists()).toBe(false);
    await wrapper.find('button').trigger('click');
    expect(wrapper.find('input').attributes('type')).toBe('text');
  });

  it('vuetify: the eye is the append-inner of the field, labelled, and disabled with it', async () => {
    const wrapper = mount(TextInput, {
      props: { type: 'password', modelValue: 'x', adapter: 'vuetify3' },
      global: { plugins: [makeVuetify()] }
    });

    await waitFor(() => wrapper.find('.v-field button.efi-password-reveal').exists());
    const button = wrapper.find('.v-field button.efi-password-reveal');

    expect(button.exists()).toBe(true);
    expect(button.attributes('aria-label')).toBeTruthy();
    await button.trigger('click');
    await waitFor(() => wrapper.find('input').attributes('type') === 'text');
    expect(wrapper.find('input').attributes('type')).toBe('text');

    await wrapper.setProps({ disabled: true });
    await waitFor(() => wrapper.find('.v-field button.efi-password-reveal').attributes('disabled') !== undefined);
    expect(wrapper.find('.v-field button.efi-password-reveal').attributes('disabled')).toBeDefined();
  });
});

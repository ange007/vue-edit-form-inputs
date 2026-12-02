import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import ImageInput from '../../../../src/components/inputs/image/index.vue';

describe('ImageInput — mode=url (default)', () => {
  it('renders a text input', () => {
    const wrapper = mount(ImageInput, { props: { modelValue: '' } });
    expect(wrapper.find('input[type="text"]').exists()).toBe(true);
  });

  it('does not render a file input', () => {
    const wrapper = mount(ImageInput, { props: { modelValue: '' } });
    expect(wrapper.find('input[type="file"]').exists()).toBe(false);
  });

  it('shows preview img when modelValue is a URL', () => {
    const wrapper = mount(ImageInput, { props: { modelValue: 'https://example.com/img.png' } });
    const img = wrapper.find('img');
    expect(img.exists()).toBe(true);
    expect(img.attributes('src')).toBe('https://example.com/img.png');
  });

  it('hides preview img and shows fallback text on img @error', async () => {
    const wrapper = mount(ImageInput, { props: { modelValue: 'https://bad.url/img.png' } });
    await wrapper.find('img').trigger('error');
    // img removed from DOM after previewError = true
    expect(wrapper.find('img').exists()).toBe(false);
    expect(wrapper.text()).toContain('Preview unavailable');
  });

  it('emits update:modelValue on text input', async () => {
    const wrapper = mount(ImageInput, { props: { modelValue: '' } });
    await wrapper.find('input[type="text"]').setValue('https://example.com/img.png');
    expect(wrapper.emitted('update:modelValue')).toBeTruthy();
    expect(wrapper.emitted('update:modelValue')![0][0]).toBe('https://example.com/img.png');
  });

  it('emits input on text input', async () => {
    const wrapper = mount(ImageInput, { props: { modelValue: '' } });
    const input = wrapper.find('input[type="text"]');
    await input.setValue('https://example.com/x.jpg');
    expect(wrapper.emitted('input')).toBeTruthy();
  });

  it('shows remove button when modelValue set, emits empty string on click', async () => {
    const wrapper = mount(ImageInput, { props: { modelValue: 'https://x.com/img.png' } });
    const btn = wrapper.find('button.efi-btn--danger');
    expect(btn.exists()).toBe(true);
    await btn.trigger('click');
    expect(wrapper.emitted('update:modelValue')![0][0]).toBe('');
  });

  it('resets previewError when modelValue changes', async () => {
    const wrapper = mount(ImageInput, { props: { modelValue: 'https://bad.url/img.png' } });
    await wrapper.find('img').trigger('error');
    expect(wrapper.text()).toContain('Preview unavailable');
    await wrapper.setProps({ modelValue: 'https://good.url/img.png' });
    expect(wrapper.text()).not.toContain('Preview unavailable');
  });
});

describe('ImageInput — mode=upload', () => {
  it('renders a file input', () => {
    const wrapper = mount(ImageInput, { props: { modelValue: '', mode: 'upload' } });
    expect(wrapper.find('input[type="file"]').exists()).toBe(true);
  });

  it('does not render a text input', () => {
    const wrapper = mount(ImageInput, { props: { modelValue: '', mode: 'upload' } });
    expect(wrapper.find('input[type="text"]').exists()).toBe(false);
  });
});

describe('ImageInput — mode=both', () => {
  it('renders tab toggle buttons', () => {
    const wrapper = mount(ImageInput, { props: { modelValue: '', mode: 'both' } });
    const btns = wrapper.findAll('button');
    const labels = btns.map(b => b.text());
    expect(labels).toContain('URL');
    expect(labels).toContain('Upload');
  });

  it('shows URL section by default', () => {
    const wrapper = mount(ImageInput, { props: { modelValue: '', mode: 'both' } });
    expect(wrapper.find('input[type="text"]').exists()).toBe(true);
    expect(wrapper.find('input[type="file"]').exists()).toBe(false);
  });

  it('switches to upload section when Upload tab clicked', async () => {
    const wrapper = mount(ImageInput, { props: { modelValue: '', mode: 'both' } });
    const uploadBtn = wrapper.findAll('button').find(b => b.text() === 'Upload')!;
    await uploadBtn.trigger('click');
    expect(wrapper.find('input[type="file"]').exists()).toBe(true);
    expect(wrapper.find('input[type="text"]').exists()).toBe(false);
  });
});

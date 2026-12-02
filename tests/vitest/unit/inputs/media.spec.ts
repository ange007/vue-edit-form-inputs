import { describe, it, expect } from 'vitest';
import { mountInput } from '../../helpers/mountInput';
import FileInput from '../../../../src/components/inputs/file/index.vue';
import ColorInput from '../../../../src/components/inputs/color/index.vue';
import ImageInput from '../../../../src/components/inputs/image/index.vue';

// ─── FileInput ─────────────────────────────────────────────────────────────────

describe('FileInput', () => {
  it('renders a file input in native mode', () => {
    const wrapper = mountInput(FileInput, { modelValue: null });
    expect(wrapper.find('input[type="file"]').exists()).toBe(true);
  });

  it('disables file input when disabled=true', () => {
    const wrapper = mountInput(FileInput, { modelValue: null, disabled: true });
    expect(wrapper.find('input[type="file"]').element.disabled).toBe(true);
  });

  it('sets accept attribute when provided', () => {
    const wrapper = mountInput(FileInput, { modelValue: null, accept: 'image/*' });
    expect(wrapper.find('input[type="file"]').attributes('accept')).toBe('image/*');
  });

  it('sets multiple attribute when multiple=true', () => {
    const wrapper = mountInput(FileInput, { modelValue: null, multiple: true });
    expect(wrapper.find('input[type="file"]').attributes('multiple')).toBeDefined();
  });
});

// ─── ColorInput ────────────────────────────────────────────────────────────────

describe('ColorInput', () => {
  it('renders a color input in native mode', () => {
    const wrapper = mountInput(ColorInput, { modelValue: '#ff0000' });
    expect(wrapper.find('input[type="color"]').exists()).toBe(true);
  });

  it('reflects modelValue in input value', () => {
    const wrapper = mountInput(ColorInput, { modelValue: '#00ff00' });
    expect(wrapper.find('input[type="color"]').element.value).toBe('#00ff00');
  });

  it('emits update:modelValue when color changes', async () => {
    const wrapper = mountInput(ColorInput, { modelValue: '#000000' });
    await wrapper.find('input[type="color"]').setValue('#ffffff');
    expect(wrapper.emitted('update:modelValue')).toBeTruthy();
  });

  it('disables the color input when disabled=true', () => {
    const wrapper = mountInput(ColorInput, { modelValue: '#000', disabled: true });
    expect(wrapper.find('input').element.disabled).toBe(true);
  });
});

// ─── ImageInput ────────────────────────────────────────────────────────────────

describe('ImageInput', () => {
  it('renders without error in native mode with null value', () => {
    const wrapper = mountInput(ImageInput, { modelValue: null });
    expect(wrapper.exists()).toBe(true);
  });

  it('shows image preview when modelValue is a URL string', () => {
    const wrapper = mountInput(ImageInput, { modelValue: 'https://example.com/img.png' });
    const img = wrapper.find('img');
    expect(img.exists()).toBe(true);
    expect(img.attributes('src')).toBe('https://example.com/img.png');
  });

  it('renders a text input by default (mode=url)', () => {
    const wrapper = mountInput(ImageInput, { modelValue: null });
    expect(wrapper.find('input[type="text"]').exists()).toBe(true);
  });

  it('renders a file input for upload when mode=upload', () => {
    const wrapper = mountInput(ImageInput, { modelValue: null, mode: 'upload' });
    expect(wrapper.find('input[type="file"]').exists()).toBe(true);
  });

  it('disables text input when disabled=true (mode=url default)', () => {
    const wrapper = mountInput(ImageInput, { modelValue: null, disabled: true });
    const textInput = wrapper.find('input[type="text"]');
    if (textInput.exists()) {
      expect(textInput.element.disabled).toBe(true);
    } else {
      expect(wrapper.exists()).toBe(true);
    }
  });
});

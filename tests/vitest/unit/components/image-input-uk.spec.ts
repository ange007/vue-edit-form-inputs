/**
 * The image input's two upload error messages (file too large / not an image)
 * go through getEFITexts(locale) instead of hardcoded English literals.
 * Mounts follow tests/vitest/unit/components/image-input.spec.ts.
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ImageInput from '../../../../src/components/inputs/image/index.vue';

function makeFile(size: number, type: string): File {
  return new File([new Uint8Array(size)], 'file.bin', { type });
}

async function triggerFileChange(wrapper: ReturnType<typeof mount>, file: File) {
  const input = wrapper.find('input[type="file"]');
  // jsdom's `files` setter type-checks against FileList, so a plain array
  // assignment throws; defineProperty bypasses the setter.
  Object.defineProperty(input.element, 'files', {
    value: [file],
    writable: false,
    configurable: true
  });
  await input.trigger('change');
}

function mountUpload(locale?: string, extra: Record<string, any> = {}) {
  const props: Record<string, any> = { modelValue: '', mode: 'upload', maxSize: 5 * 1024 * 1024, ...extra };
  if (locale) {
    props.locale = locale;
  }
  return mount(ImageInput, { props });
}

const ENGLISH_LITERALS = ['File size exceeds', 'Please select a valid image file'];

describe('ImageInput — upload error messages follow the locale', () => {
  it('uk: a too-large file gives the Ukrainian error and names the size limit in MB', async () => {
    const wrapper = mountUpload('uk');
    await triggerFileChange(wrapper, makeFile(6 * 1024 * 1024, 'image/png'));

    const text = wrapper.text();
    expect(text).not.toContain('File size exceeds');
    expect(text).toContain('Розмір файлу перевищує ліміт');
    // uk переводить одиницю у «МБ»; числовий ліміт має називатись
    expect(text).toContain('5МБ');
  });

  it('uk: locale falls back to options.locale when the locale prop is absent', async () => {
    const wrapper = mount(ImageInput, {
      props: { modelValue: '', mode: 'upload', maxSize: 7 * 1024 * 1024, options: { locale: 'uk' } }
    });

    await triggerFileChange(wrapper, makeFile(8 * 1024 * 1024, 'image/png'));

    const text = wrapper.text();
    expect(text).not.toContain('File size exceeds');
    // non-round limit: guards against the {mb} placeholder being dropped
    expect(text).toContain('Розмір файлу перевищує ліміт 7МБ');
  });

  it('uk: a non-image file gives the Ukrainian error', async () => {
    const wrapper = mountUpload('uk');
    await triggerFileChange(wrapper, makeFile(100, 'text/plain'));

    const text = wrapper.text();
    expect(text).not.toContain('Please select a valid image file');
    expect(text).toContain('Будь ласка, оберіть коректний файл зображення');
  });

  it('uk: neither of the hardcoded English literals appears in either error', async () => {
    const wrapper = mountUpload('uk');
    await triggerFileChange(wrapper, makeFile(6 * 1024 * 1024, 'text/plain'));

    for (const literal of ENGLISH_LITERALS) {
      expect(wrapper.text()).not.toContain(literal);
    }
  });

  it('en: the English texts show', async () => {
    const wrapper = mountUpload('en');
    await triggerFileChange(wrapper, makeFile(6 * 1024 * 1024, 'image/png'));
    expect(wrapper.text()).toContain('File size exceeds 5MB limit');

    await triggerFileChange(wrapper, makeFile(100, 'text/plain'));
    expect(wrapper.text()).toContain('Please select a valid image file');
  });

  it('no locale falls back to the English defaults', async () => {
    const wrapper = mountUpload(undefined);
    await triggerFileChange(wrapper, makeFile(6 * 1024 * 1024, 'image/png'));
    expect(wrapper.text()).toContain('File size exceeds 5MB limit');
  });

  it('unknown locale falls back to the English texts', async () => {
    const wrapper = mountUpload('ja');
    await triggerFileChange(wrapper, makeFile(100, 'text/plain'));
    expect(wrapper.text()).toContain('Please select a valid image file');
  });
});

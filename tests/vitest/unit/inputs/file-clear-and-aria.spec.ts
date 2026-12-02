import { describe, it, expect, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import FileInput from '../../../../src/components/inputs/file/index.vue';

const file = () => new File(['x'], 'a.txt', { type: 'text/plain' });

// jsdom only lets a file input value be set to '': watch the writes instead.
function watchValue(input: HTMLInputElement) {
  const writes: string[] = [];

  Object.defineProperty(input, 'value', {
    configurable: true,
    get: () => 'C:\\fakepath\\a.txt',
    set: (v: string) => writes.push(v)
  });

  return writes;
}

describe('file picker: the real input follows the model', () => {
  it('clears the input when the model is cleared (reset), so the same file can be picked again', async () => {
    const wrapper = mount(FileInput, { props: { adapter: 'native', modelValue: file() } });
    const writes = watchValue(wrapper.find('input[type="file"]').element as HTMLInputElement);

    await wrapper.setProps({ modelValue: null });

    expect(writes).toContain('');
    expect(wrapper.find('.efi-file-upload__name').text()).not.toContain('a.txt');
  });

  it('does not touch the input while the model still holds the file', async () => {
    const wrapper = mount(FileInput, { props: { adapter: 'native', modelValue: null } });
    const writes = watchValue(wrapper.find('input[type="file"]').element as HTMLInputElement);

    await wrapper.setProps({ modelValue: file() });

    expect(writes).toEqual([]);
  });

  it('clears the input after an upload, so the same file can be uploaded again', async () => {
    const upload = vi.fn().mockResolvedValue({ url: '/u/a.txt' });
    const wrapper = mount(FileInput, { props: { adapter: 'native', mode: 'upload', upload, modelValue: null } });
    const input = wrapper.find('input[type="file"]');
    const writes = watchValue(input.element as HTMLInputElement);

    Object.defineProperty(input.element, 'files', { value: [file()], configurable: true });
    await input.trigger('change');
    await flushPromises();

    expect(upload).toHaveBeenCalledTimes(1);
    expect(writes).toContain('');
  });
});

describe('file picker: control attributes land on the real input', () => {
  it('puts aria-required / aria-invalid on the input, not on the wrapper div', () => {
    const wrapper = mount(FileInput, {
      props: { adapter: 'native', modelValue: null },
      attrs: { 'aria-required': 'true', 'aria-invalid': 'true', 'data-x': '1' }
    });
    const input = wrapper.find('input[type="file"]');
    const root = wrapper.find('.efi-file-upload').element;

    expect(input.attributes('aria-required')).toBe('true');
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(root.getAttribute('aria-required')).toBeNull();
    expect(root.getAttribute('aria-invalid')).toBeNull();
    expect(root.getAttribute('data-x')).toBe('1');
  });
});

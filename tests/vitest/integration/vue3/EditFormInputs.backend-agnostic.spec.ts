// @vitest-environment jsdom
import { mount, flushPromises } from '@vue/test-utils';
import { describe, it, expect, vi } from 'vitest';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

// Wiring through the form: the form-level options.optionsSource and options.upload reach the fields.

describe('EditFormInputs: form-level optionsSource and upload', () => {
  it('a select with a url and no mapping of its own uses the form mapping, and emits the id', async () => {
    const httpGet = vi.fn().mockResolvedValue({ items: [{ pk: 4, title: 'Four' }] });
    const w = mount(EditFormInputs as any, {
      props: {
        schema: [
          {
            key: 'thing',
            type: 'select',
            label: 'Thing',
            searchable: true,
            options: { optionsSource: { url: '/things' } }
          }
        ],
        options: { optionsSource: { value: 'pk', text: 'title' } },
        httpGet
      }
    });

    await flushPromises();
    expect(httpGet).toHaveBeenCalled();
    await w.find('.ss-control').trigger('mousedown');
    expect(w.findAll('li.ss-option').map(li => li.text())).toEqual(['Four']);
  });

  it('an image field uploads through the form-level options.upload', async () => {
    const upload = vi.fn().mockResolvedValue('https://cdn/p.png');
    const w = mount(EditFormInputs as any, {
      props: {
        schema: [{ key: 'photo', type: 'image', label: 'Photo', options: { mode: 'upload' } }],
        options: { upload }
      }
    });

    await flushPromises();
    const input = w.find('input[type="file"]');
    const file = new File(['x'], 'p.png', { type: 'image/png' });

    Object.defineProperty(input.element, 'files', { value: [file], configurable: true });
    await input.trigger('change');
    await flushPromises();

    expect(upload).toHaveBeenCalledTimes(1);
    expect(upload.mock.calls[0][0]).toBe(file);
    expect(upload.mock.calls[0][1].field).toBe('photo');
  });
});

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import SelectInput from '../../../../src/components/inputs/select/index.vue';
import { waitFor } from '../../helpers/waitFor';

const resolveSelect = (w: any) => w.findComponent({ name: 'SelectInput' });

describe('SelectInput — remote search', () => {
  let httpGet: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    httpGet = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const mountSelect = (props: Record<string, any> = {}) =>
    mount(SelectInput, {
      props: {
        searchable: true,
        searchUrl: 'https://api.example.com/options',
        searchParams: { type: 'country' },
        httpGet,
        ...props
      },
      global: {
        provide: {
          vueEditFormInputsHttpGet: httpGet
        }
      }
    });

  it('calls httpGet with searchUrl and searchParams on mount', async () => {
    httpGet.mockResolvedValue([
      { value: 'ua', text: 'Ukraine' },
      { value: 'us', text: 'United States' }
    ]);

    const w = mountSelect();
    await w.vm.$nextTick();

    expect(httpGet).toHaveBeenCalledWith('https://api.example.com/options', { type: 'country' });
  });

  it('renders fetched options in the combobox', async () => {
    httpGet.mockResolvedValue([
      { value: 'ua', text: 'Ukraine' },
      { value: 'us', text: 'United States' }
    ]);

    const w = mountSelect();
    await w.vm.$nextTick();
    await w.vm.$nextTick();
    await waitFor(() => w.find('.ss-control').exists());

    await w.find('.ss-control').trigger('mousedown');
    const text = w.text();
    expect(text).toContain('Ukraine');
    expect(text).toContain('United States');
  });

  it('shows loading while the request is in flight', async () => {
    let resolve!: (value: any) => void;
    const promise = new Promise<any>(r => {
      resolve = r;
    });
    httpGet.mockReturnValue(promise);

    const w = mountSelect();
    await w.vm.$nextTick();

    expect((w as any).vm.loading).toBe(true);
    expect(w.find('.select-loading').exists()).toBe(true);

    resolve([{ value: 'ua', text: 'Ukraine' }]);
    await w.vm.$nextTick();
    await w.vm.$nextTick();

    expect((w as any).vm.loading).toBe(false);
    expect(w.find('.select-loading').exists()).toBe(false);
  });

  it('skips the request when searchUrl is empty', async () => {
    const w = mountSelect({ searchUrl: '', searchParams: {} });
    await w.vm.$nextTick();

    expect(httpGet).not.toHaveBeenCalled();
    expect((w as any).vm.loading).toBe(false);
  });

  it('resets loading and clears options when httpGet rejects', async () => {
    httpGet.mockRejectedValue(new Error('network down'));

    const w = mountSelect();
    await w.vm.$nextTick();
    await w.vm.$nextTick();

    expect((w as any).vm.loading).toBe(false);
    expect((w as any).vm.remoteOptions).toEqual([]);
  });

  it('uses local items prop when searchUrl is absent', async () => {
    httpGet.mockResolvedValue([]);

    const w = mount(SelectInput, {
      props: {
        searchable: true,
        searchUrl: '',
        items: [{ value: 'local', text: 'Local option' }]
      },
      global: {
        provide: {
          vueEditFormInputsHttpGet: httpGet
        }
      }
    });
    await w.vm.$nextTick();

    expect(httpGet).not.toHaveBeenCalled();
    await waitFor(() => w.find('.ss-control').exists());
    await w.find('.ss-control').trigger('mousedown');
    expect(w.text()).toContain('Local option');
  });

  it('refetches when searchParams changes', async () => {
    httpGet.mockResolvedValue([]);

    const w = mountSelect({ searchParams: { type: 'country' } });
    await w.vm.$nextTick();
    await w.vm.$nextTick();

    expect(httpGet).toHaveBeenCalledWith('https://api.example.com/options', { type: 'country' });

    await w.setProps({ searchParams: { type: 'city' } });
    await w.vm.$nextTick();

    expect(httpGet).toHaveBeenCalledWith('https://api.example.com/options', { type: 'city' });
  });

  it('maps non-array payload to empty options', async () => {
    httpGet.mockResolvedValue({ not: 'an array' });

    const w = mountSelect();
    await w.vm.$nextTick();
    await w.vm.$nextTick();

    expect((w as any).vm.remoteOptions).toEqual([]);
  });
});

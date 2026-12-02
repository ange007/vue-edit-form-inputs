import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import SelectInput from '../../../../src/components/inputs/select/index.vue';
import { defaultExtract, mapOption } from '../../../../src/utils/optionsSource';
import { waitFor } from '../../helpers/waitFor';

// Remote options without Laravel: optionsSource = { url | fetch, extract, value, text }.

const mountSelect = (props: Record<string, any> = {}, provide: Record<string, any> = {}) =>
  mount(SelectInput, { props: { searchable: true, ...props }, global: { provide } });

const optionTexts = async (w: any) => {
  await waitFor(() => w.find('.ss-control').exists());
  await w.find('.ss-control').trigger('mousedown');

  return w.findAll('li.ss-option').map((li: any) => li.text());
};

describe('defaultExtract: the shapes of a response', () => {
  const list = [{ id: 1 }];

  it.each([
    ['a bare array', list],
    ['{ data: [...] }', { data: list }],
    ['{ data: { data: [...] } } (Laravel pagination)', { data: { data: list, total: 1 } }],
    ['{ items: [...] }', { items: list }],
    ['{ data: { items: [...] } }', { data: { items: list } }]
  ])('%s', (_name, response) => {
    expect(defaultExtract(response)).toEqual(list);
  });

  it('gives [] for anything else', () => {
    expect(defaultExtract({ nothing: true })).toEqual([]);
    expect(defaultExtract(null)).toEqual([]);
    expect(defaultExtract('x')).toEqual([]);
  });
});

describe('mapOption', () => {
  it('maps {id, name} by default (no [object Object])', () => {
    expect(mapOption({ id: 7, name: 'Seven' })).toMatchObject({ value: 7, text: 'Seven' });
  });

  it('keeps {value, text} / {value, label} as they were', () => {
    expect(mapOption({ value: 'a', text: 'A' })).toMatchObject({ value: 'a', text: 'A' });
    expect(mapOption({ value: 'b', label: 'B' })).toMatchObject({ value: 'b', text: 'B' });
  });

  it('takes property names and functions', () => {
    const item = { code: 'ua', title: { en: 'Ukraine' } };

    expect(mapOption(item, { value: 'code', text: i => i.title.en })).toMatchObject({ value: 'ua', text: 'Ukraine' });
  });
});

describe('SelectInput optionsSource', () => {
  let httpGet: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    httpGet = vi.fn();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('{id,name} items render the name and emit the id', async () => {
    httpGet.mockResolvedValue([
      { id: 1, name: 'Alpha' },
      { id: 2, name: 'Beta' }
    ]);

    const w = mountSelect({ optionsSource: { url: '/api/things' }, httpGet });

    await flushPromises();
    expect(await optionTexts(w)).toEqual(['Alpha', 'Beta']);
    expect(w.text()).not.toContain('[object Object]');

    await w.findAll('li.ss-option')[1].trigger('mousedown');
    expect(w.emitted('update:modelValue')?.[0]).toEqual([2]);
  });

  it('maps with value / text given as a key or a function', async () => {
    httpGet.mockResolvedValue({ results: [{ code: 'ua', label_en: 'Ukraine' }] });

    const w = mountSelect({
      optionsSource: {
        url: '/c',
        extract: (r: any) => r.results,
        value: 'code',
        text: (i: any) => i.label_en.toUpperCase()
      },
      httpGet
    });

    await flushPromises();
    expect(await optionTexts(w)).toEqual(['UKRAINE']);
    await w.findAll('li.ss-option')[0].trigger('mousedown');
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['ua']);
  });

  it.each([
    ['[...]', [{ id: 1, name: 'One' }]],
    ['{data:[...]}', { data: [{ id: 1, name: 'One' }] }],
    ['{data:{data:[...]}}', { data: { data: [{ id: 1, name: 'One' }] } }],
    ['{items:[...]}', { items: [{ id: 1, name: 'One' }] }]
  ])('extracts the list from %s', async (_name, response) => {
    httpGet.mockResolvedValue(response);

    const w = mountSelect({ optionsSource: { url: '/x' }, httpGet });

    await flushPromises();
    expect(await optionTexts(w)).toEqual(['One']);
  });

  it('the form-level mapping applies to a select without its own mapping, the field wins over it', async () => {
    httpGet.mockResolvedValue([{ pk: 5, title: 'Five', id: 99, name: 'x' }]);

    const viaForm = mountSelect({
      optionsSource: { url: '/x' },
      formOptionsSource: { value: 'pk', text: 'title' },
      httpGet
    });

    await flushPromises();
    expect(await optionTexts(viaForm)).toEqual(['Five']);
    await viaForm.findAll('li.ss-option')[0].trigger('mousedown');
    expect(viaForm.emitted('update:modelValue')?.[0]).toEqual([5]);

    const fieldWins = mountSelect({
      optionsSource: { url: '/x', text: 'name' },
      formOptionsSource: { value: 'pk', text: 'title' },
      httpGet
    });

    await flushPromises();
    expect(await optionTexts(fieldWins)).toEqual(['x']);
  });

  it('the install-level mapping is read from the installed options', async () => {
    httpGet.mockResolvedValue([{ uuid: 'u1', caption: 'First' }]);

    const w = mountSelect(
      { optionsSource: { url: '/x' }, httpGet },
      { vueEditFormInputsOptions: { optionsSource: { value: 'uuid', text: 'caption' } } }
    );

    await flushPromises();
    expect(await optionTexts(w)).toEqual(['First']);
  });

  it('a fetch function replaces the url: it gets the query and a signal', async () => {
    const fetcher = vi.fn().mockResolvedValue({ data: { products: [{ id: 3, name: 'Three' }] } });

    const w = mountSelect({
      optionsSource: { fetch: fetcher, extract: (r: any) => r.data.products }
    });

    await flushPromises();
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher.mock.calls[0][0]).toBe('');
    expect(fetcher.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
    expect(await optionTexts(w)).toEqual(['Three']);
  });

  it('a typed query is debounced and sent as the query parameter', async () => {
    httpGet.mockResolvedValue([]);

    const w = mountSelect({ optionsSource: { url: '/s', params: { type: 'a' }, debounce: 200 }, httpGet });

    // The combobox loads on first use; the polling needs real timers.
    await waitFor(() => w.findComponent({ name: 'ComboboxInput' }).exists());
    await flushPromises();
    httpGet.mockClear();
    vi.useFakeTimers();

    const combo = w.findComponent({ name: 'ComboboxInput' });

    combo.vm.$emit('search', 'k');
    combo.vm.$emit('search', 'ky');
    combo.vm.$emit('search', 'kyi');
    vi.advanceTimersByTime(199);
    expect(httpGet).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2);
    await flushPromises();

    expect(httpGet).toHaveBeenCalledTimes(1);
    expect(httpGet.mock.calls[0][0]).toBe('/s');
    expect(httpGet.mock.calls[0][1]).toEqual({ type: 'a', q: 'kyi' });
  });

  it('a new query aborts the stale request and its answer is dropped', async () => {
    const signals: AbortSignal[] = [];
    const resolvers: Array<(v: any) => void> = [];
    const fetcher = vi.fn((_q: string, ctx: any) => {
      signals.push(ctx.signal);

      return new Promise(resolve => resolvers.push(resolve));
    });

    const w = mountSelect({ optionsSource: { fetch: fetcher, debounce: 0 } });

    // initial load (query '') is in flight; the user types before it answers
    expect(fetcher).toHaveBeenCalledTimes(1);
    const combo = w.findComponent({ name: 'ComboboxInput' });

    combo.vm.$emit('search', 'be');
    await new Promise(r => setTimeout(r, 5));

    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(signals[0].aborted).toBe(true);
    expect(signals[1].aborted).toBe(false);

    // the stale one answers last: ignored
    resolvers[1]([{ id: 2, name: 'Beta' }]);
    await flushPromises();
    resolvers[0]([{ id: 1, name: 'Alpha' }]);
    await flushPromises();

    expect(await optionTexts(w)).toEqual(['Beta']);
  });

  it('unmounting aborts the pending request', async () => {
    const signals: AbortSignal[] = [];
    const fetcher = vi.fn((_q: string, ctx: any) => {
      signals.push(ctx.signal);

      return new Promise(() => {});
    });

    const w = mountSelect({ optionsSource: { fetch: fetcher } });

    expect(signals[0].aborted).toBe(false);
    w.unmount();
    expect(signals[0].aborted).toBe(true);
  });

  it('url mode passes { signal } as the third argument of the host httpGet', async () => {
    httpGet.mockResolvedValue([]);

    mountSelect({ optionsSource: { url: '/x' }, httpGet });
    await flushPromises();

    expect(httpGet.mock.calls[0][2].signal).toBeInstanceOf(AbortSignal);
  });

  it('dataUrls responses go through the same mapping', async () => {
    httpGet.mockResolvedValue({ data: { data: [{ id: 'm1', name: 'Model 1' }] } });

    const w = mountSelect({
      searchable: false,
      dataUrls: { model: '/models' },
      fieldKey: 'brand',
      httpGet,
      modelValue: ''
    });

    await w.setProps({ modelValue: 'b1' });
    await flushPromises();

    const payload = w.emitted('load-data')?.[0]?.[0] as any;

    expect(payload.targetKey).toBe('model');
    expect(payload.options).toMatchObject([{ value: 'm1', text: 'Model 1' }]);
    expect(httpGet).toHaveBeenCalledWith('/models', { brand: 'b1' });
  });

  it('the old searchUrl / searchParams keys still work and call httpGet with two arguments', async () => {
    httpGet.mockResolvedValue({ data: { data: [{ value: 'ua', text: 'Ukraine' }] } });

    const w = mountSelect({ searchUrl: '/o', searchParams: { t: 'c' }, httpGet });

    await flushPromises();
    expect(httpGet).toHaveBeenCalledWith('/o', { t: 'c' });
    expect(await optionTexts(w)).toEqual(['Ukraine']);
  });
});

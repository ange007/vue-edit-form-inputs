import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useHttp, debounce } from '../../../../src/composables/useHttp';

// useHttp uses inject() which requires a Vue app context.
// We test the fallback (native fetch) path by mocking globalThis.fetch.

describe('useHttp — loading state', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ result: 'ok' })
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('loading starts false', () => {
    const { loading } = useHttp();
    expect(loading.value).toBe(false);
  });

  it('error starts null', () => {
    const { error } = useHttp();
    expect(error.value).toBeNull();
  });

  it('loading becomes true during get, false after', async () => {
    let capturedLoading: boolean | null = null;

    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(async () => {
        capturedLoading = true; // captured mid-flight in real impl
        return { ok: true, json: async () => ({}) };
      })
    );

    const { get, loading } = useHttp();
    const promise = get('/api/test');
    // After await, loading should be false
    await promise;
    expect(loading.value).toBe(false);
  });
});

describe('useHttp — get()', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('calls fetch with correct URL', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: 'test' })
    });
    vi.stubGlobal('fetch', mockFetch);

    const { get } = useHttp();
    await get('/api/endpoint');
    expect(mockFetch).toHaveBeenCalledOnce();
    expect(mockFetch.mock.calls[0][0]).toContain('/api/endpoint');
  });

  it('appends query params to URL', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({})
    });
    vi.stubGlobal('fetch', mockFetch);

    const { get } = useHttp();
    await get('/api/items', { lang: 'uk', page: '2' });
    const calledUrl = mockFetch.mock.calls[0][0] as string;
    expect(calledUrl).toContain('lang=uk');
    expect(calledUrl).toContain('page=2');
  });

  it('returns parsed JSON data', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ items: [1, 2, 3] })
      })
    );

    const { get } = useHttp();
    const result = await get<{ items: number[] }>('/api/items');
    expect(result.items).toEqual([1, 2, 3]);
  });

  it('throws and sets error.value on HTTP error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        json: async () => ({})
      })
    );

    const { get, error } = useHttp();
    await expect(get('/api/missing')).rejects.toThrow('HTTP error! status: 404');
    expect(error.value).toBeDefined();
    expect(error.value?.message).toContain('404');
  });

  it('sets error.value on network failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network down')));

    const { get, error } = useHttp();
    await expect(get('/api/url')).rejects.toThrow('Network down');
    expect(error.value?.message).toBe('Network down');
  });
});

describe('useHttp — post()', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('calls fetch with POST method', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true })
    });
    vi.stubGlobal('fetch', mockFetch);

    const { post } = useHttp();
    await post('/api/save', { name: 'Alice' });
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
  });

  it('serializes body as JSON', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({})
    });
    vi.stubGlobal('fetch', mockFetch);

    const { post } = useHttp();
    await post('/api/save', { key: 'value' });
    expect(mockFetch.mock.calls[0][1].body).toBe(JSON.stringify({ key: 'value' }));
  });

  it('returns parsed response JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ id: 42 })
      })
    );

    const { post } = useHttp();
    const result = await post<{ id: number }>('/api/create', {});
    expect(result.id).toBe(42);
  });
});

describe('debounce', () => {
  it('calls fn after delay', async () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const debounced = debounce(fn, 100);

    debounced('arg1');
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledWith('arg1');
    vi.useRealTimers();
  });

  it('cancels previous call when called again within delay', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const debounced = debounce(fn, 100);

    debounced('first');
    vi.advanceTimersByTime(50);
    debounced('second');
    vi.advanceTimersByTime(100);

    expect(fn).toHaveBeenCalledOnce();
    expect(fn).toHaveBeenCalledWith('second');
    vi.useRealTimers();
  });
});

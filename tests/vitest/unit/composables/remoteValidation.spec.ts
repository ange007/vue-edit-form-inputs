/**
 * Phase 10H: Remote validation helper tests.
 * Mock fetch, exercise debounce, cache, error fallback, custom validate.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRemoteRule } from '../../../../src/utils/remoteValidation';

describe('createRemoteRule', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns ValidationEngine.registerRule-friendly tuple', () => {
    const [name, validator, message, options] = createRemoteRule({
      name: 'unique_email',
      endpoint: '/api/check'
    });
    expect(name).toBe('unique_email');
    expect(typeof validator).toBe('function');
    expect(typeof message).toBe('string');
    expect(options.async).toBe(true);
  });

  it('passes for empty value without calling fetch', async () => {
    const fetchMock = vi.fn();
    const [, validator] = createRemoteRule({
      name: 't',
      endpoint: '/api/x',
      fetchImpl: fetchMock as any
    });
    const r = await validator('');
    expect(r).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('calls fetch and returns valid:true on success', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ valid: true })
    });
    const [, validator] = createRemoteRule({
      name: 't',
      endpoint: '/api/x',
      debounceMs: 100,
      fetchImpl: fetchMock as any
    });
    const promise = validator('test@example.com');
    await vi.advanceTimersByTimeAsync(100);
    const result = await promise;
    expect(result).toBe(true);
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('returns false when validate() returns false', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ valid: false })
    });
    const [, validator] = createRemoteRule({
      name: 't',
      endpoint: '/api/x',
      debounceMs: 50,
      fetchImpl: fetchMock as any
    });
    const promise = validator('taken@example.com');
    await vi.advanceTimersByTimeAsync(50);
    const result = await promise;
    expect(result).toBe(false);
  });

  it('returns false when fetch throws', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('Network'));
    const [, validator] = createRemoteRule({
      name: 't',
      endpoint: '/api/x',
      debounceMs: 50,
      fetchImpl: fetchMock as any
    });
    const promise = validator('value');
    await vi.advanceTimersByTimeAsync(50);
    const result = await promise;
    expect(result).toBe(false);
  });

  it('returns false when response.ok is false', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({})
    });
    const [, validator] = createRemoteRule({
      name: 't',
      endpoint: '/api/x',
      debounceMs: 50,
      fetchImpl: fetchMock as any
    });
    const promise = validator('value');
    await vi.advanceTimersByTimeAsync(50);
    const result = await promise;
    expect(result).toBe(false);
  });

  it('caches result for repeated same value', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ valid: true })
    });
    const [, validator] = createRemoteRule({
      name: 't',
      endpoint: '/api/x',
      debounceMs: 50,
      cacheTtl: 5000,
      fetchImpl: fetchMock as any
    });

    // First call
    const p1 = validator('foo');
    await vi.advanceTimersByTimeAsync(50);
    await p1;

    // Second call same value — cache hit, no new fetch
    const r2 = await validator('foo');
    expect(r2).toBe(true);
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('cache expires after TTL', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ valid: true })
    });
    const [, validator] = createRemoteRule({
      name: 't',
      endpoint: '/api/x',
      debounceMs: 50,
      cacheTtl: 1000,
      fetchImpl: fetchMock as any
    });

    const p1 = validator('foo');
    await vi.advanceTimersByTimeAsync(50);
    await p1;
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Advance past TTL
    await vi.advanceTimersByTimeAsync(1500);

    const p2 = validator('foo');
    await vi.advanceTimersByTimeAsync(50);
    await p2;
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('uses custom validate() to interpret response', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ available: 1 })
    });
    const [, validator] = createRemoteRule({
      name: 't',
      endpoint: '/api/x',
      debounceMs: 50,
      validate: r => r.available === 1,
      fetchImpl: fetchMock as any
    });
    const p = validator('x');
    await vi.advanceTimersByTimeAsync(50);
    expect(await p).toBe(true);
  });

  it('calls fetch with custom headers and POST body', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ valid: true })
    });
    const [, validator] = createRemoteRule({
      name: 't',
      endpoint: '/api/x',
      method: 'POST',
      headers: { 'X-Custom': 'abc' },
      payload: v => ({ email: v }),
      debounceMs: 50,
      fetchImpl: fetchMock as any
    });
    const p = validator('a@b.c');
    await vi.advanceTimersByTimeAsync(50);
    await p;

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/x');
    expect(init.method).toBe('POST');
    expect(init.headers['X-Custom']).toBe('abc');
    expect(init.body).toBe(JSON.stringify({ email: 'a@b.c' }));
  });

  it('endpoint as function builds URL from value', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ valid: true })
    });
    const [, validator] = createRemoteRule({
      name: 't',
      endpoint: v => `/api/check/${v}`,
      method: 'GET',
      debounceMs: 50,
      fetchImpl: fetchMock as any
    });
    const p = validator('alice');
    await vi.advanceTimersByTimeAsync(50);
    await p;
    expect(fetchMock.mock.calls[0][0]).toBe('/api/check/alice');
  });
});

import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  useEditFormInputs,
  getGlobalEditFormInputs,
  resetGlobalEditFormInputs
} from '../../../../src/composables/useEditFormInputs';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useEditFormInputs keeps no global state', () => {
  it('two forms do not share state through the deprecated global', () => {
    const a = useEditFormInputs({ initialData: { name: 'A' } });
    const b = useEditFormInputs({ initialData: { name: 'B' } });

    expect(getGlobalEditFormInputs()).toBeNull();
    expect(a.data.value).toEqual({ name: 'A' });
    expect(b.data.value).toEqual({ name: 'B' });

    a.updateData({ name: 'A2' });
    expect(b.data.value).toEqual({ name: 'B' });
  });

  it('creating many top-level forms logs no "Too many instances" warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});

    for (let i = 0; i < 6; i++) {
      useEditFormInputs({ initialData: { n: i }, deepLevel: 0, logging: { enabled: true, level: 'debug' } } as any);
    }

    const output = [...warn.mock.calls, ...info.mock.calls, ...log.mock.calls].flat().join(' ');
    expect(output).not.toContain('Too many');
  });

  it('getDebugInfo no longer reports an instance count', () => {
    const api = useEditFormInputs({ initialData: {} });

    expect('instanceCount' in api.getDebugInfo()).toBe(false);
  });

  it('the deprecated reset stays callable', () => {
    expect(() => resetGlobalEditFormInputs()).not.toThrow();
  });
});

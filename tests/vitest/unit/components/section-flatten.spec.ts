/**
 * Section — per-instance flatten override (Phase 9).
 *
 * Original behavior: Section default = structured (children nested under key).
 * `flatten: true` schema option overrides → children spread to root despite key.
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import Section from '../../../../src/components/structure/Section/index.vue';

const stubs = {
  EditFormInputs: { name: 'EditFormInputsStub', template: '<div class="efi-stub" />' }
};

function makeInput(key = '', opts: Record<string, any> = {}, inputs: any[] = []) {
  return {
    getKey: () => key,
    getLabel: () => 'Section',
    getOption: (k: string, fallback?: any) => (k in opts ? opts[k] : fallback),
    toObject: () => ({ key, inputs }),
    isDisabled: () => false,
    hasErrors: () => false
  };
}

describe('Section — isFlattenResolved', () => {
  it('falls back to false (structured by default)', () => {
    const w = mount(Section, {
      props: { input: makeInput('profile'), value: {} },
      global: { stubs }
    });
    expect(w.vm.isFlattenResolved).toBe(false);
  });

  it('respects global isFlatten=true', () => {
    const w = mount(Section, {
      props: { input: makeInput('profile'), value: {}, options: { isFlatten: true } },
      global: { stubs }
    });
    expect(w.vm.isFlattenResolved).toBe(true);
  });

  it('schema `flatten: true` overrides global isFlatten=false', () => {
    const w = mount(Section, {
      props: { input: makeInput('profile', { flatten: true }), value: {}, options: { isFlatten: false } },
      global: { stubs }
    });
    expect(w.vm.isFlattenResolved).toBe(true);
  });

  it('schema `flatten: false` overrides global isFlatten=true', () => {
    const w = mount(Section, {
      props: { input: makeInput('profile', { flatten: false }), value: {}, options: { isFlatten: true } },
      global: { stubs }
    });
    expect(w.vm.isFlattenResolved).toBe(false);
  });
});

describe('Section — emitUpdate behavior', () => {
  it('wraps under key when structured (default)', () => {
    const w = mount(Section, {
      props: { input: makeInput('profile'), value: {} },
      global: { stubs }
    });
    w.vm.currentData = { bio: 'X' };
    w.vm.emitUpdate();
    const payload = w.emitted('update:modelValue')![0][0] as any;
    expect(payload).toEqual({ profile: { bio: 'X' } });
  });

  it('spreads to root when flatten override is true (with key)', () => {
    const w = mount(Section, {
      props: { input: makeInput('profile', { flatten: true }), value: {}, options: { isFlatten: false } },
      global: { stubs }
    });
    w.vm.currentData = { bio: 'X' };
    w.vm.emitUpdate();
    const payload = w.emitted('update:modelValue')![0][0] as any;
    expect(payload).toEqual({ bio: 'X' });
    expect(payload.profile).toBeUndefined();
  });

  it('spreads to root when no key (KEYLESS)', () => {
    const w = mount(Section, {
      props: { input: makeInput(''), value: {} },
      global: { stubs }
    });
    w.vm.currentData = { x: 1 };
    w.vm.emitUpdate();
    const payload = w.emitted('update:modelValue')![0][0] as any;
    expect(payload).toEqual({ x: 1 });
  });
});

describe('Section — initial data extraction', () => {
  it('extracts slice when keyed + structured', () => {
    const w = mount(Section, {
      props: {
        input: makeInput('profile'),
        modelValue: { profile: { bio: 'pre' }, other: 'untouched' }
      },
      global: { stubs }
    });
    expect(w.vm.currentData).toEqual({ bio: 'pre' });
  });

  it('uses parent root when keyed + flatten override', () => {
    const w = mount(Section, {
      props: {
        input: makeInput('profile', { flatten: true }),
        modelValue: { bio: 'flat' }
      },
      global: { stubs }
    });
    expect(w.vm.currentData).toEqual({ bio: 'flat' });
  });
});

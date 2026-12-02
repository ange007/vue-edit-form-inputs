/**
 * SwitchSection's default switch label and disabled-section text go through
 * getEFITexts(options.locale) instead of hardcoded English literals.
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import SwitchSection from '../../../../src/components/structure/SwitchSection.vue';

function makeSwitchInput(opts: Record<string, any> = {}) {
  const defaults: Record<string, any> = {
    defaultEnabled: false,
    clearDataOnDisable: false,
    showDescription: true,
    useCardStyling: true,
    description: '',
    contentLabel: '',
    showAlternativeContent: false,
    alternativeText: '',
    ...opts
  };
  return {
    getKey: () => 'feature',
    // No getLabel: exercises the default switch label.
    getOption: (name: string, fallback: any = undefined) => (name in defaults ? defaults[name] : fallback),
    getInputs: () => [],
    toObject: () => ({ key: 'feature', inputs: [] }),
    isDisabled: () => false,
    hasErrors: () => false
  };
}

const globalStubs = {
  EditFormInputs: { template: '<div class="eft-stub" />' }
};

const ENGLISH_LITERALS = ['Enable Section', 'This section is currently disabled'];

function mountSwitch(locale?: string, opts: Record<string, any> = {}) {
  return mount(SwitchSection, {
    props: {
      input: makeSwitchInput(opts),
      modelValue: { enabled: false, data: {} },
      options: locale ? { locale } : {}
    },
    global: { stubs: globalStubs }
  });
}

describe('SwitchSection — chrome texts follow options.locale', () => {
  it('uk mount shows neither of the hardcoded English literals', () => {
    const wrapper = mountSwitch('uk', { showAlternativeContent: true });
    const text = wrapper.text();

    for (const literal of ENGLISH_LITERALS) {
      expect(text).not.toContain(literal);
    }
  });

  it('uk mount shows the Ukrainian label and disabled text', () => {
    const wrapper = mountSwitch('uk', { showAlternativeContent: true });
    const text = wrapper.text();

    expect(text).toContain('Увімкнути секцію');
    expect(text).toContain('Ця секція наразі вимкнена');
  });

  it('en mount shows both English texts', () => {
    const wrapper = mountSwitch('en', { showAlternativeContent: true });
    const text = wrapper.text();

    expect(text).toContain('Enable Section');
    expect(text).toContain('This section is currently disabled');
  });

  it('no locale falls back to the English defaults', () => {
    const wrapper = mountSwitch(undefined, { showAlternativeContent: true });
    const text = wrapper.text();

    expect(text).toContain('Enable Section');
    expect(text).toContain('This section is currently disabled');
  });

  it('unknown locale falls back to the English texts', () => {
    const wrapper = mountSwitch('ja', { showAlternativeContent: true });
    const text = wrapper.text();

    expect(text).toContain('Enable Section');
    expect(text).toContain('This section is currently disabled');
  });

  it('explicit alternativeText option wins over the locale default', () => {
    const wrapper = mountSwitch('uk', { showAlternativeContent: true, alternativeText: 'Власний текст' });

    expect(wrapper.text()).toContain('Власний текст');
    expect(wrapper.text()).not.toContain('Ця секція наразі вимкнена');
  });

  it('explicit input label wins over the locale default', () => {
    const input = makeSwitchInput();
    (input as any).getLabel = () => 'Увімкнути функцію';
    const wrapper = mount(SwitchSection, {
      props: {
        input,
        modelValue: { enabled: false, data: {} },
        options: { locale: 'uk' }
      },
      global: { stubs: globalStubs }
    });

    expect(wrapper.text()).toContain('Увімкнути функцію');
    expect(wrapper.text()).not.toContain('Увімкнути секцію');
  });
});

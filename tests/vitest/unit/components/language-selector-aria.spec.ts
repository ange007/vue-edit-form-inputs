import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import LanguageSelector from '../../../../src/components/common/LanguageSelector.vue';

describe('LanguageSelector aria-label', () => {
  it('defaults aria-label to "Language"', () => {
    const wrapper = mount(LanguageSelector, {
      props: { modelValue: 'en' }
    });
    const select = wrapper.find('select');
    expect(select.exists()).toBe(true);
    expect(select.attributes('aria-label')).toBe('Language');
  });

  it('uses the given ariaLabel prop', () => {
    const wrapper = mount(LanguageSelector, {
      props: { modelValue: 'en', ariaLabel: 'Мова' }
    });
    const select = wrapper.find('select');
    expect(select.attributes('aria-label')).toBe('Мова');
  });
});

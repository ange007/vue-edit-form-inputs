import { describe, it, expect } from 'vitest';
import { mountInput } from '../../helpers/mountInput';
import CodeInput from '../../../../src/components/inputs/code/index.vue';
import EditorInput from '../../../../src/components/inputs/editor/index.vue';
import RichTextInput from '../../../../src/components/inputs/rich-text/index.vue';

// ─── CodeInput ─────────────────────────────────────────────────────────────────

describe('CodeInput', () => {
  it('renders without error in native mode', () => {
    const wrapper = mountInput(CodeInput, { modelValue: 'const x = 1' });
    expect(wrapper.exists()).toBe(true);
  });

  it('renders a textarea fallback in native mode', () => {
    const wrapper = mountInput(CodeInput, { modelValue: 'code here' });
    // Code editor native fallback is a textarea
    expect(wrapper.find('textarea').exists()).toBe(true);
  });

  it('emits update:modelValue when textarea value changes', async () => {
    const wrapper = mountInput(CodeInput, { modelValue: '' });
    const ta = wrapper.find('textarea');
    if (ta.exists()) {
      await ta.setValue('new code');
      expect(wrapper.emitted('update:modelValue')).toBeTruthy();
    } else {
      expect(wrapper.exists()).toBe(true);
    }
  });

  it('disables the textarea when disabled=true', () => {
    const wrapper = mountInput(CodeInput, { modelValue: '', disabled: true });
    const ta = wrapper.find('textarea');
    if (ta.exists()) {
      expect(ta.element.disabled).toBe(true);
    } else {
      expect(wrapper.exists()).toBe(true);
    }
  });
});

// ─── EditorInput ───────────────────────────────────────────────────────────────

describe('EditorInput', () => {
  it('renders without error in native mode', () => {
    const wrapper = mountInput(EditorInput, { modelValue: '<p>Hello</p>' });
    expect(wrapper.exists()).toBe(true);
  });

  it('renders a textarea fallback in native mode', () => {
    const wrapper = mountInput(EditorInput, { modelValue: '<p>content</p>' });
    expect(wrapper.find('textarea').exists()).toBe(true);
  });

  it('shows modelValue in textarea', () => {
    const wrapper = mountInput(EditorInput, { modelValue: '<p>test</p>' });
    const ta = wrapper.find('textarea');
    if (ta.exists()) {
      expect(ta.element.value).toContain('test');
    }
  });

  it('emits update:modelValue when textarea changes', async () => {
    const wrapper = mountInput(EditorInput, { modelValue: '' });
    const ta = wrapper.find('textarea');
    if (ta.exists()) {
      await ta.setValue('<p>typed</p>');
      expect(wrapper.emitted('update:modelValue')).toBeTruthy();
    } else {
      expect(wrapper.exists()).toBe(true);
    }
  });
});

// ─── RichTextInput ─────────────────────────────────────────────────────────────

describe('RichTextInput', () => {
  it('renders without error in native mode', () => {
    const wrapper = mountInput(RichTextInput, { modelValue: '<p>Rich text</p>' });
    expect(wrapper.exists()).toBe(true);
  });

  it('renders a textarea fallback in native mode', () => {
    const wrapper = mountInput(RichTextInput, { modelValue: '<p>content</p>' });
    expect(wrapper.find('textarea').exists()).toBe(true);
  });

  it('shows modelValue in textarea', () => {
    const wrapper = mountInput(RichTextInput, { modelValue: '<p>hello</p>' });
    const ta = wrapper.find('textarea');
    if (ta.exists()) {
      expect(ta.element.value).toContain('hello');
    }
  });

  it('emits update:modelValue when textarea changes', async () => {
    const wrapper = mountInput(RichTextInput, { modelValue: '' });
    const ta = wrapper.find('textarea');
    if (ta.exists()) {
      await ta.setValue('<p>new content</p>');
      expect(wrapper.emitted('update:modelValue')).toBeTruthy();
    } else {
      expect(wrapper.exists()).toBe(true);
    }
  });
});

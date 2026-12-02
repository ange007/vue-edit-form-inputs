/**
 * A text field renders exactly one control.
 *
 * The password reveal toggle (efi-feature-missing-inputs-s4) put a `<button v-if>` between the
 * adapter `<component v-if>` and the native fallback `<input v-else>`, so the `v-else` bound to the
 * button instead of to the adapter: every non-password field rendered the adapter's input AND the
 * fallback input, both with the same id.
 */
import { describe, it, expect } from 'vitest';
import { mountInput } from '../../helpers/mountInput';
import TextInput from '../../../../src/components/inputs/text/index.vue';

describe('Text input renders one control', () => {
  for (const type of ['text', 'email', 'tel', 'url', 'search', 'password']) {
    it(`type="${type}" renders exactly one <input>`, () => {
      const wrapper = mountInput(TextInput, { type, modelValue: '', id: `f-${type}` });

      expect(wrapper.findAll('input')).toHaveLength(1);
      expect(wrapper.findAll(`#f-${type}`)).toHaveLength(1);
    });
  }

  it('password keeps exactly one reveal button', () => {
    const wrapper = mountInput(TextInput, { type: 'password', modelValue: '' });

    expect(wrapper.findAll('button')).toHaveLength(1);
  });
});

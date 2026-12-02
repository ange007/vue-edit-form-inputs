/**
 * efi-a11y-control-attributes, stage 5: the required marker in the field
 * label must be accessible *text*, not a decorative star carrying an
 * aria-label that a screen reader would never announce as part of the label.
 *
 * The star stays as the visual cue (efi-required class + title attribute,
 * which existing tests and designs rely on) but becomes aria-hidden; the
 * actual "required" wording moves into a visually hidden span inside the
 * same <label>, so the accessible name of the label includes it.
 */
// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

const stubs = {
  TextInput: true,
  SelectInput: true,
  NumberInput: true
};

const mountForm = (schema: Record<string, unknown>[]) =>
  mount(EditFormInputs as any, {
    props: { schema, options: { isFlatten: true } },
    global: { stubs }
  });

describe('EditFormInputs required label — accessible text (efi-a11y-control-attributes s5)', () => {
  it('puts visually hidden required text inside the label and hides the star from the a11y tree', async () => {
    const wrapper = mountForm([{ type: 'text', key: 'name', label: 'Name', rules: 'required' }]);
    await wrapper.vm.$nextTick();

    const label = wrapper.find('label.efi-label');
    expect(label.exists()).toBe(true);

    // The star is decorative: hidden from assistive tech, keeps its class and title.
    const star = label.find('.efi-required');
    expect(star.exists()).toBe(true);
    expect(star.attributes('aria-hidden')).toBe('true');
    expect(star.attributes('aria-label')).toBeUndefined();
    expect(star.attributes('title')).toBeTruthy();
    expect(star.text().trim()).toBe('*');

    // The real wording sits inside the same label, visually hidden.
    const hidden = label.find('.efi-visually-hidden');
    expect(hidden.exists()).toBe(true);
    expect(hidden.text().trim()).toBe('Required field');

    // The star precedes the accessible wording in the DOM, so the accessible
    // name reads "Name * Required field", not "Name Required field *".
    expect(star.element.nextElementSibling).toBe(hidden.element);

    // From the consumer's point of view: the label's accessible name carries
    // the required wording. A stray aria-label on a non-hidden element would
    // replace the text content here and fail this assertion.
    expect(label.text().replace(/\s+/g, ' ').trim()).toContain('Name');
    expect(label.text().replace(/\s+/g, ' ').trim()).toContain('Required field');
  });

  it('renders neither the star nor the hidden text for optional fields', async () => {
    const wrapper = mountForm([{ type: 'text', key: 'nickname', label: 'Nickname' }]);
    await wrapper.vm.$nextTick();

    const label = wrapper.find('label.efi-label');
    expect(label.exists()).toBe(true);
    expect(label.find('.efi-required').exists()).toBe(false);
    expect(label.find('.efi-visually-hidden').exists()).toBe(false);
  });

  it('also marks the field required when only the schema flag (not rules) says so', async () => {
    const wrapper = mountForm([{ type: 'text', key: 'email', label: 'Email', required: true }]);
    await wrapper.vm.$nextTick();

    const label = wrapper.find('label.efi-label');
    expect(label.find('.efi-required').attributes('aria-hidden')).toBe('true');
    expect(label.find('.efi-visually-hidden').text().trim()).toBe('Required field');
  });
});

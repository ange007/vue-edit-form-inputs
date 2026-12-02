import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { SchemaParser, createSchemaParser } from '../../../../src/core/SchemaParser';
import HiddenInput from '../../../../src/components/inputs/hidden/index.vue';

// Import the inputs barrel so `hidden -> HiddenInput` is registered in the
// global plugin registry before SchemaParser resolves components.
import '../../../../src/components/inputs';

describe("SchemaParser resolves 'hidden' type to HiddenInput component", () => {
  let parser: SchemaParser;

  beforeEach(() => {
    parser = createSchemaParser({
      language: 'en',
      strictMode: true,
      allowUnknownTypes: false
    });
  });

  it('parses a hidden schema item without unknown-type errors', () => {
    const result = parser.parse([{ type: 'hidden', key: 'token', value: 'secret' }]);

    expect(result.errors).toEqual([]);
    expect(result.inputs).toHaveLength(1);
  });

  it('resolves hidden type to the HiddenInput component via getComponent()', () => {
    const result = parser.parse([{ type: 'hidden', key: 'token', value: 'secret' }]);

    const input = result.inputs[0];
    const component = input.getComponent();
    expect(component).toBe(HiddenInput);
  });

  it('renders a hidden input element when mounted', () => {
    const result = parser.parse([{ type: 'hidden', key: 'token', value: 'secret' }]);
    const input = result.inputs[0];
    const component = input.getComponent();

    const wrapper = mount(component as any, {
      props: { modelValue: 'secret' }
    });

    const el = wrapper.find('input[type="hidden"]');
    expect(el.exists()).toBe(true);
    expect((el.element as HTMLInputElement).value).toBe('secret');
  });

  it('does not route hidden through nested structures', () => {
    const result = parser.parse([{ type: 'hidden', key: 'token', value: 'secret' }]);

    expect(result.inputs[0].getComponent()).toBe(HiddenInput);
    expect(result.inputs[0].isStructure()).toBe(false);
  });
});

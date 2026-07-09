import type { Meta, StoryObj } from '@storybook/vue3';
import EditFormInputs from '../components/EditFormInputs.vue';

const meta: Meta<typeof EditFormInputs> = {
  title: 'Inputs/Toggle',
  component: EditFormInputs,
  parameters: { layout: 'padded' },
  args: { uiAdapter: 'native', isFlatten: true }
};

export default meta;
type Story = StoryObj<typeof EditFormInputs>

// ─── checkbox ──────────────────────────────────────────────────────────────

export const CheckboxDefault: Story = {
  name: 'checkbox — default',
  args: {
    modelValue: { agree: false },
    schema: [{ type: 'checkbox', key: 'agree', label: 'I agree to the terms' }]
  }
};

export const CheckboxChecked: Story = {
  name: 'checkbox — checked',
  args: {
    modelValue: { agree: true },
    schema: [{ type: 'checkbox', key: 'agree', label: 'I agree to the terms' }]
  }
};

export const CheckboxDisabled: Story = {
  name: 'checkbox — disabled',
  args: {
    modelValue: { agree: true },
    schema: [{ type: 'checkbox', key: 'agree', label: 'I agree to the terms', disabled: true }]
  }
};

export const CheckboxRequired: Story = {
  name: 'checkbox — required',
  args: {
    modelValue: { agree: false },
    schema: [{ type: 'checkbox', key: 'agree', label: 'Accept terms (required)', required: true }]
  }
};

// ─── switch ────────────────────────────────────────────────────────────────

export const SwitchDefault: Story = {
  name: 'switch — default',
  args: {
    modelValue: { active: false },
    schema: [{ type: 'switch', key: 'active', label: 'Active' }]
  }
};

export const SwitchOn: Story = {
  name: 'switch — on',
  args: {
    modelValue: { active: true },
    schema: [{ type: 'switch', key: 'active', label: 'Active' }]
  }
};

export const SwitchDisabled: Story = {
  name: 'switch — disabled',
  args: {
    modelValue: { active: false },
    schema: [{ type: 'switch', key: 'active', label: 'Active', disabled: true }]
  }
};

// ─── radio ─────────────────────────────────────────────────────────────────

const radioOptions = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' }
];

export const RadioDefault: Story = {
  name: 'radio — default',
  args: {
    modelValue: {},
    schema: [{ type: 'radio', key: 'size', label: 'Size', options: radioOptions }]
  }
};

export const RadioWithValue: Story = {
  name: 'radio — with value',
  args: {
    modelValue: { size: 'medium' },
    schema: [{ type: 'radio', key: 'size', label: 'Size', options: radioOptions }]
  }
};

export const RadioDisabled: Story = {
  name: 'radio — disabled',
  args: {
    modelValue: { size: 'small' },
    schema: [{ type: 'radio', key: 'size', label: 'Size', options: radioOptions, disabled: true }]
  }
};

export const RadioRequired: Story = {
  name: 'radio — required',
  args: {
    modelValue: {},
    schema: [{ type: 'radio', key: 'size', label: 'Size', options: radioOptions, required: true }]
  }
};

// ─── checkbox-group ────────────────────────────────────────────────────────

const groupOptions = [
  { value: 'news', label: 'News' },
  { value: 'updates', label: 'Updates' },
  { value: 'promotions', label: 'Promotions' }
];

export const CheckboxGroupDefault: Story = {
  name: 'checkbox-group — default',
  args: {
    modelValue: { subscriptions: [] },
    schema: [{ type: 'checkbox-group', key: 'subscriptions', label: 'Subscribe to', options: groupOptions }]
  }
};

export const CheckboxGroupWithValue: Story = {
  name: 'checkbox-group — with value',
  args: {
    modelValue: { subscriptions: ['news', 'updates'] },
    schema: [{ type: 'checkbox-group', key: 'subscriptions', label: 'Subscribe to', options: groupOptions }]
  }
};

export const CheckboxGroupDisabled: Story = {
  name: 'checkbox-group — disabled',
  args: {
    modelValue: { subscriptions: ['news'] },
    schema: [{ type: 'checkbox-group', key: 'subscriptions', label: 'Subscribe to', options: groupOptions, disabled: true }]
  }
};

// ─── button-toggle-group ───────────────────────────────────────────────────

const toggleButtons = [
  { value: 'left', label: 'Left' },
  { value: 'center', label: 'Center' },
  { value: 'right', label: 'Right' }
];

export const ButtonToggleGroupSingle: Story = {
  name: 'button-toggle-group — single-select',
  args: {
    modelValue: { align: 'center' },
    schema: [{ type: 'button-toggle-group', key: 'align', label: 'Alignment', buttons: toggleButtons, multiple: false }]
  }
};

export const ButtonToggleGroupMulti: Story = {
  name: 'button-toggle-group — multi-select',
  args: {
    modelValue: { features: ['a', 'c'] },
    schema: [{
      type: 'button-toggle-group', key: 'features', label: 'Features', multiple: true,
      buttons: [
        { value: 'a', label: 'Feature A' },
        { value: 'b', label: 'Feature B' },
        { value: 'c', label: 'Feature C' }
      ]
    }]
  }
};

export const ButtonToggleGroupVertical: Story = {
  name: 'button-toggle-group — vertical',
  args: {
    modelValue: { dir: 'top' },
    schema: [{
      type: 'button-toggle-group', key: 'dir', label: 'Direction', vertical: true,
      buttons: [{ value: 'top', label: 'Top' }, { value: 'bottom', label: 'Bottom' }]
    }]
  }
};

export const ButtonToggleGroupDisabled: Story = {
  name: 'button-toggle-group — disabled',
  args: {
    modelValue: { align: 'left' },
    schema: [{ type: 'button-toggle-group', key: 'align', label: 'Alignment', buttons: toggleButtons, disabled: true }]
  }
};

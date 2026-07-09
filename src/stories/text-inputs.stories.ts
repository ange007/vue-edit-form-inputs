import type { Meta, StoryObj } from '@storybook/vue3';
import EditFormInputs from '../components/EditFormInputs.vue';

const meta: Meta<typeof EditFormInputs> = {
  title: 'Inputs/Text',
  component: EditFormInputs,
  parameters: { layout: 'padded' },
  args: { uiAdapter: 'native', isFlatten: true }
};

export default meta;
type Story = StoryObj<typeof EditFormInputs>

// ─── text ──────────────────────────────────────────────────────────────────

export const TextDefault: Story = {
  name: 'text — default',
  args: {
    modelValue: {},
    schema: [{ type: 'text', key: 'name', label: 'Name', placeholder: 'Enter name...' }]
  }
};

export const TextWithValue: Story = {
  name: 'text — with value',
  args: {
    modelValue: { name: 'John Doe' },
    schema: [{ type: 'text', key: 'name', label: 'Name' }]
  }
};

export const TextDisabled: Story = {
  name: 'text — disabled',
  args: {
    modelValue: { name: 'Readonly value' },
    schema: [{ type: 'text', key: 'name', label: 'Name', disabled: true }]
  }
};

export const TextRequired: Story = {
  name: 'text — required',
  args: {
    modelValue: {},
    schema: [{ type: 'text', key: 'name', label: 'Name', required: true, placeholder: 'Required field' }]
  }
};

// ─── email ─────────────────────────────────────────────────────────────────

export const EmailDefault: Story = {
  name: 'email — default',
  args: {
    modelValue: {},
    schema: [{ type: 'email', key: 'email', label: 'Email', placeholder: 'user@example.com' }]
  }
};

export const EmailWithValue: Story = {
  name: 'email — with value',
  args: {
    modelValue: { email: 'john@example.com' },
    schema: [{ type: 'email', key: 'email', label: 'Email' }]
  }
};

export const EmailDisabled: Story = {
  name: 'email — disabled',
  args: {
    modelValue: { email: 'readonly@example.com' },
    schema: [{ type: 'email', key: 'email', label: 'Email', disabled: true }]
  }
};

export const EmailRequired: Story = {
  name: 'email — required',
  args: {
    modelValue: {},
    schema: [{ type: 'email', key: 'email', label: 'Email', required: true }]
  }
};

// ─── number ────────────────────────────────────────────────────────────────

export const NumberDefault: Story = {
  name: 'number — default',
  args: {
    modelValue: {},
    schema: [{ type: 'number', key: 'count', label: 'Count', placeholder: '0' }]
  }
};

export const NumberWithValue: Story = {
  name: 'number — with value',
  args: {
    modelValue: { count: 42 },
    schema: [{ type: 'number', key: 'count', label: 'Count', min: 0, max: 100 }]
  }
};

export const NumberDisabled: Story = {
  name: 'number — disabled',
  args: {
    modelValue: { count: 99 },
    schema: [{ type: 'number', key: 'count', label: 'Count', disabled: true }]
  }
};

export const NumberRequired: Story = {
  name: 'number — required',
  args: {
    modelValue: {},
    schema: [{ type: 'number', key: 'count', label: 'Count', required: true, min: 1 }]
  }
};

// ─── textarea ──────────────────────────────────────────────────────────────

export const TextareaDefault: Story = {
  name: 'textarea — default',
  args: {
    modelValue: {},
    schema: [{ type: 'textarea', key: 'bio', label: 'Bio', placeholder: 'Write something...' }]
  }
};

export const TextareaWithValue: Story = {
  name: 'textarea — with value',
  args: {
    modelValue: { bio: 'Hello, I am a developer.' },
    schema: [{ type: 'textarea', key: 'bio', label: 'Bio', rows: 4 }]
  }
};

export const TextareaDisabled: Story = {
  name: 'textarea — disabled',
  args: {
    modelValue: { bio: 'Read-only content.' },
    schema: [{ type: 'textarea', key: 'bio', label: 'Bio', disabled: true }]
  }
};

export const TextareaRequired: Story = {
  name: 'textarea — required',
  args: {
    modelValue: {},
    schema: [{ type: 'textarea', key: 'bio', label: 'Bio', required: true }]
  }
};

// ─── range ─────────────────────────────────────────────────────────────────

export const RangeDefault: Story = {
  name: 'range — default',
  args: {
    modelValue: {},
    schema: [{ type: 'range', key: 'volume', label: 'Volume', min: 0, max: 100 }]
  }
};

export const RangeWithValue: Story = {
  name: 'range — with value',
  args: {
    modelValue: { volume: 65 },
    schema: [{ type: 'range', key: 'volume', label: 'Volume', min: 0, max: 100, step: 5 }]
  }
};

export const RangeDisabled: Story = {
  name: 'range — disabled',
  args: {
    modelValue: { volume: 30 },
    schema: [{ type: 'range', key: 'volume', label: 'Volume', disabled: true }]
  }
};

// ─── spin-number ───────────────────────────────────────────────────────────

export const SpinNumberDefault: Story = {
  name: 'spin-number — default',
  args: {
    modelValue: {},
    schema: [{ type: 'spin-number', key: 'qty', label: 'Quantity', min: 0, max: 99 }]
  }
};

export const SpinNumberWithValue: Story = {
  name: 'spin-number — with value',
  args: {
    modelValue: { qty: 5 },
    schema: [{ type: 'spin-number', key: 'qty', label: 'Quantity', min: 0, max: 99 }]
  }
};

export const SpinNumberDisabled: Story = {
  name: 'spin-number — disabled',
  args: {
    modelValue: { qty: 3 },
    schema: [{ type: 'spin-number', key: 'qty', label: 'Quantity', disabled: true }]
  }
};

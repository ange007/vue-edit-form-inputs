import type { Meta, StoryObj } from '@storybook/vue3';
import EditFormInputs from '../components/EditFormInputs.vue';

const meta: Meta<typeof EditFormInputs> = {
  title: 'Inputs/Media',
  component: EditFormInputs,
  parameters: { layout: 'padded' },
  args: { uiAdapter: 'native', isFlatten: true }
};

export default meta;
type Story = StoryObj<typeof EditFormInputs>

// ─── color ─────────────────────────────────────────────────────────────────

export const ColorDefault: Story = {
  name: 'color — default',
  args: {
    modelValue: {},
    schema: [{ type: 'color', key: 'brandColor', label: 'Brand Color' }]
  }
};

export const ColorWithValue: Story = {
  name: 'color — with value',
  args: {
    modelValue: { brandColor: '#3498db' },
    schema: [{ type: 'color', key: 'brandColor', label: 'Brand Color' }]
  }
};

export const ColorDisabled: Story = {
  name: 'color — disabled',
  args: {
    modelValue: { brandColor: '#e74c3c' },
    schema: [{ type: 'color', key: 'brandColor', label: 'Brand Color', disabled: true }]
  }
};

// ─── file ──────────────────────────────────────────────────────────────────

export const FileDefault: Story = {
  name: 'file — default',
  args: {
    modelValue: {},
    schema: [{ type: 'file', key: 'document', label: 'Upload Document' }]
  }
};

export const FileDisabled: Story = {
  name: 'file — disabled',
  args: {
    modelValue: {},
    schema: [{ type: 'file', key: 'document', label: 'Upload Document', disabled: true }]
  }
};

export const FileRequired: Story = {
  name: 'file — required',
  args: {
    modelValue: {},
    schema: [{ type: 'file', key: 'document', label: 'Upload Document', required: true }]
  }
};

// ─── image ─────────────────────────────────────────────────────────────────

export const ImageDefault: Story = {
  name: 'image — default',
  args: {
    modelValue: {},
    schema: [{ type: 'image', key: 'avatar', label: 'Avatar' }]
  }
};

export const ImageDisabled: Story = {
  name: 'image — disabled',
  args: {
    modelValue: {},
    schema: [{ type: 'image', key: 'avatar', label: 'Avatar', disabled: true }]
  }
};

export const ImageRequired: Story = {
  name: 'image — required',
  args: {
    modelValue: {},
    schema: [{ type: 'image', key: 'avatar', label: 'Avatar', required: true }]
  }
};

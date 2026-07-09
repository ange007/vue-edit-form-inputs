import type { Meta, StoryObj } from '@storybook/vue3';
import EditFormInputs from '../components/EditFormInputs.vue';

const meta: Meta<typeof EditFormInputs> = {
  title: 'Inputs/DateTime',
  component: EditFormInputs,
  parameters: { layout: 'padded' },
  args: { uiAdapter: 'native', isFlatten: true }
};

export default meta;
type Story = StoryObj<typeof EditFormInputs>

// ─── date ──────────────────────────────────────────────────────────────────

export const DateDefault: Story = {
  name: 'date — default',
  args: {
    modelValue: {},
    schema: [{ type: 'date', key: 'birthdate', label: 'Date of Birth' }]
  }
};

export const DateWithValue: Story = {
  name: 'date — with value',
  args: {
    modelValue: { birthdate: '1990-06-15' },
    schema: [{ type: 'date', key: 'birthdate', label: 'Date of Birth' }]
  }
};

export const DateDisabled: Story = {
  name: 'date — disabled',
  args: {
    modelValue: { birthdate: '1990-06-15' },
    schema: [{ type: 'date', key: 'birthdate', label: 'Date of Birth', disabled: true }]
  }
};

export const DateRequired: Story = {
  name: 'date — required',
  args: {
    modelValue: {},
    schema: [{ type: 'date', key: 'birthdate', label: 'Date of Birth', required: true }]
  }
};

// ─── time ──────────────────────────────────────────────────────────────────

export const TimeDefault: Story = {
  name: 'time — default',
  args: {
    modelValue: {},
    schema: [{ type: 'time', key: 'meetingTime', label: 'Meeting Time' }]
  }
};

export const TimeWithValue: Story = {
  name: 'time — with value',
  args: {
    modelValue: { meetingTime: '14:30' },
    schema: [{ type: 'time', key: 'meetingTime', label: 'Meeting Time' }]
  }
};

export const TimeDisabled: Story = {
  name: 'time — disabled',
  args: {
    modelValue: { meetingTime: '09:00' },
    schema: [{ type: 'time', key: 'meetingTime', label: 'Meeting Time', disabled: true }]
  }
};

export const TimeRequired: Story = {
  name: 'time — required',
  args: {
    modelValue: {},
    schema: [{ type: 'time', key: 'meetingTime', label: 'Meeting Time', required: true }]
  }
};

// ─── date-time ─────────────────────────────────────────────────────────────

export const DateTimeDefault: Story = {
  name: 'date-time — default',
  args: {
    modelValue: {},
    schema: [{ type: 'date-time', key: 'eventStart', label: 'Event Start' }]
  }
};

export const DateTimeWithValue: Story = {
  name: 'date-time — with value',
  args: {
    modelValue: { eventStart: '2026-04-25T14:30' },
    schema: [{ type: 'date-time', key: 'eventStart', label: 'Event Start' }]
  }
};

export const DateTimeDisabled: Story = {
  name: 'date-time — disabled',
  args: {
    modelValue: { eventStart: '2026-01-01T09:00' },
    schema: [{ type: 'date-time', key: 'eventStart', label: 'Event Start', disabled: true }]
  }
};

// ─── date-range ────────────────────────────────────────────────────────────

export const DateRangeDefault: Story = {
  name: 'date-range — default',
  args: {
    modelValue: {},
    schema: [{ type: 'date-range', key: 'period', label: 'Vacation Period' }]
  }
};

export const DateRangeWithValue: Story = {
  name: 'date-range — with value',
  args: {
    modelValue: { period: { start: '2026-06-01', end: '2026-06-15' } },
    schema: [{ type: 'date-range', key: 'period', label: 'Vacation Period' }]
  }
};

export const DateRangeDisabled: Story = {
  name: 'date-range — disabled',
  args: {
    modelValue: { period: { start: '2026-01-01', end: '2026-12-31' } },
    schema: [{ type: 'date-range', key: 'period', label: 'Vacation Period', disabled: true }]
  }
};

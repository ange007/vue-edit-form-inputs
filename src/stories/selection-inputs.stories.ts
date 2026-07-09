import type { Meta, StoryObj } from '@storybook/vue3';
import EditFormInputs from '../components/EditFormInputs.vue';

const meta: Meta<typeof EditFormInputs> = {
  title: 'Inputs/Selection',
  component: EditFormInputs,
  parameters: { layout: 'padded' },
  args: { uiAdapter: 'native', isFlatten: true }
};

export default meta;
type Story = StoryObj<typeof EditFormInputs>

// ─── select ────────────────────────────────────────────────────────────────

const countryOptions = [
  { value: '', text: 'Select country...' },
  { value: 'ua', text: 'Ukraine' },
  { value: 'us', text: 'United States' },
  { value: 'de', text: 'Germany' }
];

export const SelectDefault: Story = {
  name: 'select — default',
  args: {
    modelValue: {},
    schema: [{ type: 'select', key: 'country', label: 'Country', options: countryOptions }]
  }
};

export const SelectWithValue: Story = {
  name: 'select — with value',
  args: {
    modelValue: { country: 'ua' },
    schema: [{ type: 'select', key: 'country', label: 'Country', options: countryOptions }]
  }
};

export const SelectDisabled: Story = {
  name: 'select — disabled',
  args: {
    modelValue: { country: 'us' },
    schema: [{ type: 'select', key: 'country', label: 'Country', options: countryOptions, disabled: true }]
  }
};

export const SelectRequired: Story = {
  name: 'select — required',
  args: {
    modelValue: {},
    schema: [{ type: 'select', key: 'country', label: 'Country', options: countryOptions, required: true }]
  }
};

// ─── tags ──────────────────────────────────────────────────────────────────

export const TagsDefault: Story = {
  name: 'tags — default',
  args: {
    modelValue: { tags: [] },
    schema: [{ type: 'tags', key: 'tags', label: 'Tags', placeholder: 'Add tag...' }]
  }
};

export const TagsWithValue: Story = {
  name: 'tags — with value',
  args: {
    modelValue: { tags: ['vue', 'typescript', 'forms'] },
    schema: [{ type: 'tags', key: 'tags', label: 'Tags' }]
  }
};

export const TagsDisabled: Story = {
  name: 'tags — disabled',
  args: {
    modelValue: { tags: ['locked', 'tags'] },
    schema: [{ type: 'tags', key: 'tags', label: 'Tags', disabled: true }]
  }
};

export const TagsRequired: Story = {
  name: 'tags — required',
  args: {
    modelValue: { tags: [] },
    schema: [{ type: 'tags', key: 'tags', label: 'Tags', required: true }]
  }
};

// ─── select-search (datalist) ──────────────────────────────────────────────

const searchOptions = [
  { value: 'ua', text: 'Ukraine' },
  { value: 'us', text: 'United States' },
  { value: 'de', text: 'Germany' },
  { value: 'fr', text: 'France' },
  { value: 'jp', text: 'Japan' }
];

export const SelectSearchDefault: Story = {
  name: 'select-search — default',
  args: {
    modelValue: {},
    schema: [{ type: 'select-search', key: 'country', label: 'Country', options: searchOptions, placeholder: 'Type to search...' }]
  }
};

export const SelectSearchWithValue: Story = {
  name: 'select-search — with value',
  args: {
    modelValue: { country: 'ua' },
    schema: [{ type: 'select-search', key: 'country', label: 'Country', options: searchOptions }]
  }
};

export const SelectSearchStrict: Story = {
  name: 'select-search — strict (no free text)',
  args: {
    modelValue: {},
    schema: [{ type: 'select-search', key: 'country', label: 'Country', options: searchOptions, allowFreeText: false }]
  }
};

export const SelectSearchDisabled: Story = {
  name: 'select-search — disabled',
  args: {
    modelValue: { country: 'ua' },
    schema: [{ type: 'select-search', key: 'country', label: 'Country', options: searchOptions, disabled: true }]
  }
};

import type { Meta, StoryObj } from '@storybook/vue3';
import EditFormInputs from '../components/EditFormInputs.vue';

const meta: Meta<typeof EditFormInputs> = {
  title: 'Conditional/Visibility',
  component: EditFormInputs,
  parameters: { layout: 'padded' },
  args: { uiAdapter: 'native', isFlatten: true }
};

export default meta;
type Story = StoryObj<typeof EditFormInputs>

// Legacy primitive format (equals)
export const LegacyEquals: Story = {
  name: 'visible — primitive (equals)',
  args: {
    modelValue: { role: 'admin' },
    schema: [
      { type: 'select', key: 'role', label: 'Role', options: [
        { value: 'admin', text: 'Admin' },
        { value: 'user', text: 'User' }
      ] },
      { type: 'text', key: 'adminNotes', label: 'Admin Notes (visible when role=admin)', visible: { role: 'admin' } }
    ]
  }
};

// Operator format — greater_than
export const OperatorGreaterThan: Story = {
  name: 'visible — { value, operator: greater_than }',
  args: {
    modelValue: { age: 21 },
    schema: [
      { type: 'number', key: 'age', label: 'Age' },
      { type: 'checkbox', key: 'agree', label: 'I am over 18 (visible when age > 18)', visible: { age: { value: 18, operator: 'greater_than' } } }
    ]
  }
};

// Array of rules (OR)
export const ArrayOfRules: Story = {
  name: 'visible — array (OR match)',
  args: {
    modelValue: { role: 'editor' },
    schema: [
      { type: 'select', key: 'role', label: 'Role', options: [
        { value: 'admin', text: 'Admin' },
        { value: 'editor', text: 'Editor' },
        { value: 'user', text: 'User' }
      ] },
      { type: 'text', key: 'permissions', label: 'Permissions (admin OR editor)', visible: { role: ['admin', 'editor'] } }
    ]
  }
};

// Multiple fields (AND)
export const MultipleFieldsAnd: Story = {
  name: 'visible — multiple fields (AND)',
  args: {
    modelValue: { role: 'admin', active: true },
    schema: [
      { type: 'select', key: 'role', label: 'Role', options: [
        { value: 'admin', text: 'Admin' },
        { value: 'user', text: 'User' }
      ] },
      { type: 'switch', key: 'active', label: 'Active' },
      { type: 'text', key: 'adminPanel', label: 'Admin Panel URL (admin AND active)', visible: { role: 'admin', active: true } }
    ]
  }
};

// not_empty operator
export const NotEmptyOperator: Story = {
  name: 'visible — operator: not_empty',
  args: {
    modelValue: { tags: ['vue'] },
    schema: [
      { type: 'tags', key: 'tags', label: 'Tags' },
      { type: 'textarea', key: 'tagsDescription', label: 'Description (visible when tags not empty)', visible: { tags: { operator: 'not_empty' } } }
    ]
  }
};

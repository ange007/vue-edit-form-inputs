import type { Meta, StoryObj } from '@storybook/vue3';
import EditFormInputs from '../components/EditFormInputs.vue';

const meta: Meta<typeof EditFormInputs> = {
  title: 'Structure/Accordion',
  component: EditFormInputs,
  parameters: { layout: 'padded' },
  args: { uiAdapter: 'native', isFlatten: true }
};

export default meta;
type Story = StoryObj<typeof EditFormInputs>

const faqInputs = [
  { key: 'faq1', label: 'How to install?', inputs: [{ key: 'a1', type: 'textarea', label: 'Answer' }] },
  { key: 'faq2', label: 'How to configure?', inputs: [{ key: 'a2', type: 'textarea', label: 'Answer' }] },
  { key: 'faq3', label: 'Troubleshooting tips', inputs: [{ key: 'a3', type: 'textarea', label: 'Answer' }] }
];

export const SingleOpen: Story = {
  name: 'accordion — single-open (default)',
  args: {
    modelValue: {},
    schema: [{ type: 'accordion', label: 'FAQ', inputs: faqInputs }]
  }
};

export const OpenFirst: Story = {
  name: 'accordion — openFirst',
  args: {
    modelValue: { a1: 'Pre-filled answer' },
    schema: [{ type: 'accordion', label: 'FAQ (first opened)', openFirst: true, inputs: faqInputs }]
  }
};

export const MultipleOpen: Story = {
  name: 'accordion — multiple-open',
  args: {
    modelValue: {},
    schema: [{
      type: 'accordion-section',
      label: 'Settings (multi-open)',
      multiple: true,
      inputs: [
        { key: 's1', label: 'General', defaultOpen: true, inputs: [{ key: 'name', type: 'text', label: 'Name' }] },
        { key: 's2', label: 'Appearance', defaultOpen: true, inputs: [{ key: 'theme', type: 'select', label: 'Theme', options: [{ value: 'l', text: 'Light' }, { value: 'd', text: 'Dark' }] }] },
        { key: 's3', label: 'Advanced', inputs: [{ key: 'debug', type: 'switch', label: 'Debug' }] }
      ]
    }]
  }
};

export const Flush: Story = {
  name: 'accordion — flush (no border)',
  args: {
    modelValue: {},
    schema: [{ type: 'accordion', label: 'Flush style', flush: true, openFirst: true, inputs: faqInputs }]
  }
};

export const Disabled: Story = {
  name: 'accordion — disabled',
  args: {
    modelValue: {},
    schema: [{ type: 'accordion', label: 'Read-only', disabled: true, openFirst: true, inputs: faqInputs }]
  }
};

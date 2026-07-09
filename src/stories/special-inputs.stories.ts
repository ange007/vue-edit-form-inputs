import type { Meta, StoryObj } from '@storybook/vue3';
import EditFormInputs from '../components/EditFormInputs.vue';

const meta: Meta<typeof EditFormInputs> = {
  title: 'Inputs/Special',
  component: EditFormInputs,
  parameters: { layout: 'padded' },
  args: { uiAdapter: 'native', isFlatten: true }
};

export default meta;
type Story = StoryObj<typeof EditFormInputs>

// ─── code ──────────────────────────────────────────────────────────────────

export const CodeDefault: Story = {
  name: 'code — default',
  args: {
    modelValue: {},
    schema: [{ type: 'code', key: 'snippet', label: 'Code Snippet', language: 'javascript' }]
  }
};

export const CodeWithValue: Story = {
  name: 'code — with value',
  args: {
    modelValue: { snippet: 'console.log("Hello, World!")' },
    schema: [{ type: 'code', key: 'snippet', label: 'Code Snippet', language: 'javascript' }]
  }
};

export const CodeDisabled: Story = {
  name: 'code — disabled',
  args: {
    modelValue: { snippet: 'const x = 42' },
    schema: [{ type: 'code', key: 'snippet', label: 'Code Snippet', language: 'javascript', disabled: true }]
  }
};

// ─── editor (rich editor) ──────────────────────────────────────────────────

export const EditorDefault: Story = {
  name: 'editor — default',
  args: {
    modelValue: {},
    schema: [{ type: 'editor', key: 'content', label: 'Content' }]
  }
};

export const EditorWithValue: Story = {
  name: 'editor — with value',
  args: {
    modelValue: { content: '<p>Hello <strong>World</strong></p>' },
    schema: [{ type: 'editor', key: 'content', label: 'Content' }]
  }
};

export const EditorDisabled: Story = {
  name: 'editor — disabled',
  args: {
    modelValue: { content: '<p>Read-only content</p>' },
    schema: [{ type: 'editor', key: 'content', label: 'Content', disabled: true }]
  }
};

// ─── rich-text ─────────────────────────────────────────────────────────────

export const RichTextDefault: Story = {
  name: 'rich-text — default',
  args: {
    modelValue: {},
    schema: [{ type: 'rich-text', key: 'body', label: 'Body Text' }]
  }
};

export const RichTextWithValue: Story = {
  name: 'rich-text — with value',
  args: {
    modelValue: { body: 'Some rich text content' },
    schema: [{ type: 'rich-text', key: 'body', label: 'Body Text' }]
  }
};

// ─── button ────────────────────────────────────────────────────────────────

export const ButtonDefault: Story = {
  name: 'button — default',
  args: {
    modelValue: {},
    schema: [{ type: 'button', key: 'submit', label: 'Submit', buttonText: 'Click Me' }]
  }
};

export const ButtonDisabled: Story = {
  name: 'button — disabled',
  args: {
    modelValue: {},
    schema: [{ type: 'button', key: 'submit', label: 'Submit', buttonText: 'Disabled', disabled: true }]
  }
};

// ─── map ───────────────────────────────────────────────────────────────────

export const MapDefault: Story = {
  name: 'map — default',
  args: {
    modelValue: {},
    schema: [{ type: 'map', key: 'location', label: 'Location' }]
  }
};

export const MapWithValue: Story = {
  name: 'map — with value',
  args: {
    modelValue: { location: { lat: 50.4501, lng: 30.5234 } },
    schema: [{ type: 'map', key: 'location', label: 'Location' }]
  }
};

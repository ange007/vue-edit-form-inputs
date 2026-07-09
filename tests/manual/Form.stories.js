import ManualTestForm from './Form.vue'

export default {
  title: 'Manual Tests/Form Test',
  component: ManualTestForm,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: `
# Manual Form Test

This is a comprehensive manual test page for the EditFormInputs component.

## Features Tested

### Basic Inputs
- Text input
- Number input with min/max
- Color picker
- Checkbox
- Select (single)

### Advanced Inputs
- Textarea
- Email input
- Password input
- Date picker

## Data Modes

### Flatten Mode (Left Panel)
Data is stored in a flat structure:
\`\`\`js
{
  "text": "value",
  "number": 42,
  "checkbox": true
}
\`\`\`

### Structured Mode (Right Panel)
Data is stored in a nested structure:
\`\`\`js
{
  "text": "value",
  "number": 42,
  "checkbox": true
}
\`\`\`

## Usage

1. Fill in the form fields in both panels
2. Watch the data structure update in real-time
3. Check the browser console for update events
        `,
      },
    },
  },
}

// Default story
export const Default = () => ({
  components: { ManualTestForm },
  template: '<manual-test-form />',
})

// Story with pre-filled data
export const WithData = () => ({
  components: { ManualTestForm },
  template: '<manual-test-form />',
  mounted() {
    // Pre-fill some data for testing
    setTimeout(() => {
      this.$children[0].flattenData = {
        text: 'Pre-filled text',
        number: 42,
        checkbox: true,
        color: '#ff0000',
      }
      this.$children[0].structuredData = {
        main: {
          text: 'Structured text',
          number: 99,
        },
      }
    }, 100)
  },
})

WithData.parameters = {
  docs: {
    description: {
      story: 'Form pre-filled with sample data for quick testing',
    },
  },
}

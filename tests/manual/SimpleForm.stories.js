import { EditFormInputs } from '../../src/index.js'

export default {
  title: 'Manual Tests/Simple Form',
  component: EditFormInputs,
}

export const SimpleTest = () => ({
  components: { EditFormInputs },
  data() {
    return {
      formData: {},
      schema: [
        {
          type: 'text',
          key: 'name',
          label: 'Name',
          value: 'Test',
        },
        {
          type: 'number',
          key: 'age',
          label: 'Age',
          value: 0,
        },
      ],
    }
  },
  template: `
    <div style="padding: 20px;">
      <h3>Simple Test Form</h3>
      <EditFormInputs
        v-model="formData"
        :schema="schema"
      />
      <hr>
      <pre>{{ JSON.stringify(formData, null, 2) }}</pre>
    </div>
  `,
})

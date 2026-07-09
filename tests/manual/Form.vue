<template>
  <div class="container-fluid py-4">
    <div class="row">
      <div class="col-md-6">
        <div class="card">
          <div class="card-header bg-primary text-white">
            <h5 class="mb-0">📊 Flatten Mode (isFlatten: true)</h5>
            <small>Data stored in flat structure</small>
          </div>
          <div class="card-body">
            <edit-form-inputs
              v-model="flattenData"
              :schema="getSchema()"
              :options="{ isFlatten: true }"
              @update:modelValue="onFlattenUpdated"
            />

            <div class="alert alert-info mt-3">
              <strong>Data Structure:</strong>
              <pre class="mb-0 mt-2">{{ JSON.stringify(flattenData, null, 2) }}</pre>
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-6">
        <div class="card">
          <div class="card-header bg-success text-white">
            <h5 class="mb-0">🗂️ Structured Mode (isFlatten: false)</h5>
            <small>Data stored in nested structure</small>
          </div>
          <div class="card-body">
            <edit-form-inputs
              v-model="structuredData"
              :schema="getSchema()"
              :options="{ isFlatten: false }"
              @update:modelValue="onStructuredUpdated"
            />

            <div class="alert alert-info mt-3">
              <strong>Data Structure:</strong>
              <pre class="mb-0 mt-2">{{ JSON.stringify(structuredData, null, 2) }}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue-demi'
import { EditFormInputs } from '../../src/index.js'

export default defineComponent({
  name: 'ManualTestForm',

  components: {
    EditFormInputs,
  },

  data() {
    return {
      flattenData: {},
      structuredData: {},
    }
  },

  methods: {
    onFlattenUpdated(data) {
      console.log('Flatten data updated:', data)
    },

    onStructuredUpdated(data) {
      console.log('Structured data updated:', data)
    },

    getSchema() {
      // Return simple flat schema for now
      return [
        ...this.getMainInputs(),
        ...this.getAdditionalInputs(),
      ]
    },

    getMainInputs() {
      return [
        {
          type: 'text',
          key: 'text',
          label: 'Text Input',
          placeholder: 'Enter text...',
        },
        {
          type: 'number',
          key: 'number',
          label: 'Number',
          options: {
            min: 0,
            max: 100,
          },
        },
        {
          type: 'color',
          key: 'color',
          label: 'Color',
        },
        {
          type: 'checkbox',
          key: 'checkbox',
          label: 'Checkbox',
        },
        {
          type: 'select',
          key: 'select',
          label: 'Select',
          options: {
            items: [
              { label: 'Option One', value: 'one' },
              { label: 'Option Two', value: 'two' },
              { label: 'Option Three', value: 'three' },
            ],
          },
        },
      ]
    },

    getAdditionalInputs() {
      return [
        {
          type: 'textarea',
          key: 'textarea',
          label: 'Textarea',
          rows: 4,
          placeholder: 'Enter multi-line text...',
        },
        {
          type: 'email',
          key: 'email',
          label: 'Email',
          placeholder: 'user@example.com',
        },
        {
          type: 'password',
          key: 'password',
          label: 'Password',
          placeholder: 'Enter password',
        },
        {
          type: 'date',
          key: 'date',
          label: 'Date',
        },
      ]
    },
  },
})
</script>

<style scoped>
.card {
  margin-bottom: 1.5rem;
  border: 1px solid #dee2e6;
  border-radius: 0.25rem;
}

.card-header {
  padding: 0.75rem 1.25rem;
  border-bottom: 1px solid #dee2e6;
}

.card-body {
  padding: 1.25rem;
}

.alert {
  padding: 0.75rem 1.25rem;
  border: 1px solid transparent;
  border-radius: 0.25rem;
}

.alert-info {
  color: #004085;
  background-color: #cce5ff;
  border-color: #b8daff;
}

pre {
  font-size: 0.875rem;
  background-color: #f8f9fa;
  padding: 0.5rem;
  border-radius: 0.25rem;
  overflow-x: auto;
}

.bg-primary {
  background-color: #007bff !important;
}

.bg-success {
  background-color: #28a745 !important;
}

.text-white {
  color: #fff !important;
}
</style>

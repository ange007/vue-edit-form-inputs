<template>
  <div class="image-input-wrapper">
    <!-- Tab toggle for both mode -->
    <div v-if="mode === 'both'" class="btn-group btn-group-sm mb-2">
      <button
        type="button"
        :class="['btn', activeTab === 'url' ? 'btn-primary' : 'btn-outline-secondary']"
        @click="activeTab = 'url'"
      >
        {{ i18n.t('image.url') }}
      </button>
      <button
        type="button"
        :class="['btn', activeTab === 'upload' ? 'btn-primary' : 'btn-outline-secondary']"
        @click="activeTab = 'upload'"
      >
        {{ i18n.t('image.upload') }}
      </button>
    </div>

    <!-- URL section -->
    <template v-if="showUrlMode">
      <input
        :id="inputId"
        type="text"
        :value="modelValue"
        :disabled="disabled"
        :placeholder="placeholder || i18n.t('image.enterUrl')"
        class="form-control mb-2"
        @input="onUrlInput"
        @change="$emit('change', $event.target.value)"
      />
      <div v-if="modelValue && !previewError" class="image-preview mb-2">
        <img
          :src="modelValue"
          :alt="i18n.t('image.preview')"
          class="rounded border"
          style="max-width: 300px; max-height: 300px; object-fit: contain;"
          @error="previewError = true"
        />
      </div>
      <p v-if="previewError && modelValue" class="small text-muted mb-2">{{ i18n.t('image.previewUnavailable') }}</p>
      <button
        v-if="modelValue"
        type="button"
        class="btn btn-danger btn-sm mb-2"
        @click="clearImage"
      >
        {{ i18n.t('image.removeImage') }}
      </button>
    </template>

    <!-- Upload section -->
    <template v-if="showUploadMode">
      <input
        type="file"
        :multiple="multiple"
        :disabled="disabled"
        :accept="accept"
        class="form-control mb-2"
        @change="handleFileChange"
      />
      <div v-if="uploading" class="alert alert-info mb-2">
        <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
        {{ i18n.t('image.uploading') }}
      </div>
    </template>

    <!-- Error message -->
    <div v-if="error" class="alert alert-danger mb-2 p-2" role="alert">{{ error }}</div>
  </div>
</template>

<script>
import { defineComponent } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { useUiI18n } from '../../../composables/useUiI18n';

export default defineComponent({
  name: 'ImageInput',

  props: {
    ...baseInputProps,
    mode: {
      type: String,
      default: 'url',
      validator: v => ['url', 'upload', 'both'].includes(v)
    },
    accept: { type: String, default: 'image/*' },
    uploadUrl: { type: String, default: '/api/upload' },
    uploadData: { type: Object, default: () => ({}) },
    multiple: { type: Boolean, default: false },
    maxSize: { type: Number, default: 5242880 }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  setup() {
    return { i18n: useUiI18n() };
  },

  data() {
    return {
      inputId: this.id || generateInputId(),
      previewError: false,
      uploading: false,
      error: '',
      activeTab: 'url'
    };
  },

  computed: {
    showUrlMode() {
      return this.mode === 'url' || (this.mode === 'both' && this.activeTab === 'url');
    },
    showUploadMode() {
      return this.mode === 'upload' || (this.mode === 'both' && this.activeTab === 'upload');
    }
  },

  watch: {
    modelValue() {
      this.previewError = false;
    }
  },

  methods: {
    onUrlInput(event) {
      const val = event.target.value;

      this.$emit('update:modelValue', val);
      this.$emit('input', val);
    },

    handleFileChange(event) {
      const files = event.target.files;

      if (!files || files.length === 0) {
return;
}

      const file = files[0];

      if (file.size > this.maxSize) {
        this.error = `File size exceeds ${this.maxSize / 1024 / 1024}MB limit`;

        return;
      }

      if (!file.type.startsWith('image/')) {
        this.error = 'Please select a valid image file';

        return;
      }

      this.error = '';
      this.uploadFile(file);
    },

    async uploadFile(file) {
      this.uploading = true;
      const formData = new FormData();

      formData.append('file', file);
      Object.entries(this.uploadData).forEach(([key, value]) => {
        formData.append(key, String(value));
      });
      try {
        const response = await fetch(this.uploadUrl, { method: 'POST', body: formData });

        if (!response.ok) {
throw new Error('Upload failed');
}

        const data = await response.json();

        this.$emit('update:modelValue', data.url || data.path);
      } catch (err) {
        this.error = err instanceof Error ? err.message : 'Upload failed';
        this.$emit('error', this.error);
      } finally {
        this.uploading = false;
      }
    },

    clearImage() {
      this.$emit('update:modelValue', '');
      this.$emit('input', '');
    }
  }
});
</script>

<style scoped>
.image-input-wrapper {
  width: 100%;
}

.image-preview {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>

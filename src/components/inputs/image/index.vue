<template>
  <div class="image-input-wrapper">
    <div v-if="mode === 'both'" :class="sc('efi-btn-group efi-btn-group--sm efi-mb-2')">
      <button
        type="button"
        :class="sc('efi-btn', activeTab === 'url' ? 'efi-btn--primary' : 'efi-btn--outline-secondary')"
        @click="activeTab = 'url'"
      >
        {{ i18n.t('image.url') }}
      </button>
      <button
        type="button"
        :class="sc('efi-btn', activeTab === 'upload' ? 'efi-btn--primary' : 'efi-btn--outline-secondary')"
        @click="activeTab = 'upload'"
      >
        {{ i18n.t('image.upload') }}
      </button>
    </div>

    <template v-if="showUrlMode">
      <input
        :id="inputId"
        :aria-describedby="ariaDescribedby"
        type="text"
        :value="modelValue"
        :disabled="disabled"
        :placeholder="placeholder || i18n.t('image.enterUrl')"
        :class="sc('efi-control efi-mb-2')"
        @input="onUrlInput"
        @change="$emit('change', $event.target.value)"
      />
      <div v-if="modelValue && !previewError" :class="sc('image-preview efi-mb-2')">
        <img
          :src="modelValue"
          :alt="i18n.t('image.preview')"
          :class="sc('efi-rounded efi-border')"
          style="max-width: 300px; max-height: 300px; object-fit: contain"
          @error="previewError = true"
        />
      </div>
      <p v-if="previewError && modelValue" :class="sc('efi-small efi-muted efi-mb-2')">
        {{ i18n.t('image.previewUnavailable') }}
      </p>
      <button
        v-if="modelValue"
        type="button"
        :class="sc('efi-btn efi-btn--danger efi-btn--sm efi-mb-2')"
        @click="clearImage"
      >
        {{ i18n.t('image.removeImage') }}
      </button>
    </template>

    <template v-if="showUploadMode">
      <!-- the same picker as the file field: the browser's own file button is drawn in the browser's locale -->
      <div class="efi-image-upload efi-mb-2">
        <input
          :id="uploadInputId"
          ref="fileInput"
          type="file"
          class="efi-image-upload__input"
          :class="sc('efi-sr-only')"
          :multiple="multiple"
          :disabled="disabled || uploading"
          :accept="accept"
          :aria-label="uiText('image.upload')"
          @change="handleFileChange"
        />
        <label
          :for="uploadInputId"
          class="efi-image-upload__pick"
          :class="[
            sc('efi-btn efi-btn--outline-secondary'),
            { 'efi-image-upload__pick--disabled': disabled || uploading }
          ]"
          >{{ uiText('file.choose') }}</label
        >
        <span class="efi-image-upload__name" :class="sc('efi-muted')">{{ pickedName || uiText('file.noFile') }}</span>
      </div>
      <div v-if="uploading" :class="sc('efi-alert efi-alert--info efi-mb-2')" role="status">
        <span :class="sc('efi-spinner efi-spinner--sm efi-me-2')" aria-hidden="true"></span>
        {{ i18n.t('image.uploading') }}
        <progress :value="uploadProgress" max="100" :aria-label="i18n.t('image.uploading')"></progress>
        <span>{{ Math.round(uploadProgress) }}%</span>
        <button
          type="button"
          :class="sc('efi-btn efi-btn--sm efi-btn--outline-secondary efi-ms-2')"
          @click="cancelUpload"
        >
          {{ i18n.t('upload.cancel') }}
        </button>
      </div>
    </template>

    <div v-if="error || uploadError" :class="sc('efi-alert efi-alert--danger efi-mb-2 efi-p-2')" role="alert">
      {{ error || uploadError }}
    </div>
  </div>
</template>

<script>
import { useShellClasses } from '../../../composables/useShellClasses';
import { defineComponent } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { useUiI18n } from '../../../composables/useUiI18n';
import { EFI_INSTALL_OPTIONS_KEY } from '../../../composables/injectionKeys';
import { useUploader } from '../../../composables/useUploader';
import { resolveUpload } from '../../../utils/upload';

export default defineComponent({
  name: 'ImageInput',

  inject: {
    _installOptions: { from: EFI_INSTALL_OPTIONS_KEY, default: null }
  },

  props: {
    ...baseInputProps,
    mode: {
      type: String,
      default: 'url',
      validator: v => ['url', 'upload', 'both'].includes(v)
    },
    accept: { type: String, default: 'image/*' },
    // The endpoint of the default upload; without it (here, on the form, at install) '/api/upload'.
    uploadUrl: { type: String, default: undefined },
    uploadData: { type: Object, default: () => ({}) },
    uploadHeaders: { type: [Object, Function], default: undefined },
    // upload(file, { field, onProgress, signal }) => Promise<{ url } | string>: replaces the default upload.
    upload: { type: Function, default: undefined },
    // The upload settings of the form (options.upload / uploadUrl / uploadHeaders), set by the form.
    formUpload: { type: Object, default: null },
    fieldKey: { type: String, default: '' },
    multiple: { type: Boolean, default: false },
    maxSize: { type: Number, default: 5242880 },
    // UI-chrome locale (the i18n of the form, in this locale when given): checkbox-group pattern; `options` carries
    // the form locale when rendered inside <edit-form-inputs>.
    locale: { type: String, default: undefined },
    options: { type: Object, default: () => ({}) }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  setup() {
    const { sc } = useShellClasses();
    const { uploading, progress, error, start, cancel } = useUploader();

    return {
      sc,
      i18n: useUiI18n(),
      uploading,
      uploadProgress: progress,
      uploadError: error,
      startUpload: start,
      cancelUpload: cancel
    };
  },

  data() {
    return {
      inputId: this.id || generateInputId(),
      previewError: false,
      pickedName: '',
      error: '',
      activeTab: 'url'
    };
  },

  computed: {
    uploadInputId() {
      return `${this.inputId}-file`;
    },
    showUrlMode() {
      return this.mode === 'url' || (this.mode === 'both' && this.activeTab === 'url');
    },
    showUploadMode() {
      return this.mode === 'upload' || (this.mode === 'both' && this.activeTab === 'upload');
    }
  },

  watch: {
    modelValue(value) {
      this.previewError = false;

      // a cleared model (reset, remove) empties the real input too, so the same file can be picked again
      if (!value) {
        this.pickedName = '';

        if (this.$refs.fileInput) {
          this.$refs.fileInput.value = '';
        }
      }
    }
  },

  methods: {
    uiText(key) {
      return this.i18n.t(key, [], this.locale || this.options?.locale || undefined);
    },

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

      this.pickedName = Array.from(files)
        .map(f => f.name)
        .join(', ');

      if (file.size > this.maxSize) {
        this.error = this.uiText('image.tooLarge').replace('{mb}', String(this.maxSize / 1024 / 1024));

        return;
      }

      if (!file.type.startsWith('image/')) {
        this.error = this.uiText('image.notAnImage');

        return;
      }

      this.error = '';
      this.uploadFile(file);
    },

    async uploadFile(file) {
      // Priority: the field (props) > the form > the install options; an `upload` function wins over the default one.
      const upload = resolveUpload([
        this._installOptions,
        this.formUpload,
        {
          upload: this.upload,
          uploadUrl: this.uploadUrl,
          uploadHeaders: this.uploadHeaders,
          uploadData: this.uploadData
        }
      ]);
      const uploaded = await this.startUpload(file, upload, this.fieldKey || this.name || '');

      if (uploaded) {
        this.$emit('update:modelValue', uploaded.url);
      } else if (this.uploadError) {
        this.$emit('error', this.uploadError);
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

.efi-image-upload {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.efi-image-upload__pick {
  margin: 0;
  cursor: pointer;
}

.efi-image-upload__pick--disabled {
  opacity: 0.65;
  pointer-events: none;
}

.efi-image-upload__input:focus-visible + .efi-image-upload__pick {
  outline: 2px solid var(--efi-color-focus, var(--efi-host-color-focus, #86b7fe));
  outline-offset: 2px;
}

.efi-image-upload__name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.image-preview {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>

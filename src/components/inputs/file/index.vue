<template>
  <!-- mode="upload": the file goes to the upload contract (upload / uploadUrl / httpPost) and the model holds its url.
       The native (no adapter pack) control shares this picker: the browser's own file button is drawn in the
       browser's locale, not the form's. The real input stays in the DOM (visually hidden, still focusable). -->
  <div v-if="isUploadMode || !adapterComponent" class="efi-file-upload" v-bind="rootAttrs">
    <input
      :id="inputId"
      ref="fileInput"
      v-bind="controlAttrs"
      :aria-describedby="ariaDescribedby"
      class="efi-file-upload__input"
      :class="sc('efi-sr-only')"
      type="file"
      :accept="accept"
      :multiple="multiple"
      :disabled="disabled || uploading"
      :required="required"
      @change="onPick"
    />
    <label
      :for="inputId"
      class="efi-file-upload__pick"
      :class="[sc('efi-btn efi-btn--outline-secondary'), { 'efi-file-upload__pick--disabled': disabled || uploading }]"
      >{{ i18n.t('file.choose') }}</label
    >
    <span class="efi-file-upload__name" :class="sc('efi-muted')">{{ fileLabel }}</span>
    <div v-if="uploading" class="efi-file-upload-status" role="status">
      <progress
        class="efi-file-upload__progress"
        :value="uploadProgress"
        max="100"
        :aria-label="i18n.t('upload.uploading')"
      ></progress>
      <span>{{ Math.round(uploadProgress) }}%</span>
      <button
        type="button"
        class="efi-file-upload-cancel"
        :class="sc('efi-btn efi-btn--sm efi-btn--outline-danger')"
        @click="cancelUpload"
      >
        {{ i18n.t('upload.cancel') }}
      </button>
    </div>
    <div v-if="uploadError" class="efi-file-upload-error" :class="sc('efi-feedback')" role="alert">
      {{ uploadError }}
    </div>
  </div>
  <component
    :is="adapterComponent"
    v-else
    v-bind="$attrs"
    :id="inputId"
    :aria-describedby="ariaDescribedby"
    :model-value="modelValue"
    :multiple="multiple"
    :accept="accept"
    :disabled="disabled"
    :required="required"
    :error-message="errorMessage"
    @update:modelValue="handleInput"
    @change="handleChange"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { resolveAdapterComponent } from '../../../adapters/components';
import { useUiI18n } from '../../../composables/useUiI18n';
import { EFI_INSTALL_OPTIONS_KEY } from '../../../composables/injectionKeys';
import { useShellClasses } from '../../../composables/useShellClasses';
import { useUploader } from '../../../composables/useUploader';
import { resolveUpload } from '../../../utils/upload';

export default defineComponent({
  name: 'FileInput',

  // The attributes of the field (aria-*, name) belong to the real input, not to the wrapper div.
  inheritAttrs: false,

  inject: {
    _installOptions: { from: EFI_INSTALL_OPTIONS_KEY, default: null }
  },
  props: {
    ...baseInputProps,
    multiple: { type: Boolean, default: false },
    accept: { type: String, default: '' },
    // 'raw' (default): the model holds the File (the host decides how to send it).
    // 'upload': the file is uploaded on select and the model holds the url (a list of urls when `multiple`).
    mode: {
      type: String,
      default: 'raw',
      validator: (v: string) => ['raw', 'upload'].includes(v)
    },
    // mode 'upload': upload(file, { field, onProgress, signal }) => Promise<{ url } | string>
    upload: { type: Function, default: undefined },
    uploadUrl: { type: String, default: undefined },
    uploadData: { type: Object, default: () => ({}) },
    uploadHeaders: { type: [Object, Function], default: undefined },
    // The upload settings of the form (options.upload / uploadUrl / uploadHeaders), set by the form.
    formUpload: { type: Object, default: null },
    fieldKey: { type: String, default: '' }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error', 'uploaded'],

  setup() {
    const { uploading, progress, error, start, cancel } = useUploader();
    const { sc } = useShellClasses();

    return {
      i18n: useUiI18n(),
      sc,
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
      pickedNames: [] as string[]
    };
  },

  computed: {
    isUploadMode(): boolean {
      return this.mode === 'upload';
    },
    controlAttrs(): Record<string, unknown> {
      return Object.fromEntries(Object.entries(this.$attrs).filter(([k]) => k.startsWith('aria-') || k === 'name'));
    },
    rootAttrs(): Record<string, unknown> {
      return Object.fromEntries(Object.entries(this.$attrs).filter(([k]) => !(k.startsWith('aria-') || k === 'name')));
    },
    adapterComponent(): unknown {
      return resolveAdapterComponent('file', this.adapter, null);
    },
    // What the model holds, as names: a File / FileList, or the url(s) in upload mode. While an upload runs
    // the model is still the old value, so the names of the files being sent are shown instead.
    fileLabel(): string {
      const value = this.modelValue as any;
      let names: string[] = [];

      if (this.uploading) {
        names = this.pickedNames;
      } else if (value) {
        const list = Array.isArray(value)
          ? value
          : typeof value === 'object' && !('name' in value) && 'length' in value
            ? Array.from(value)
            : [value];

        names = list
          .map((item: any) =>
            typeof item === 'string' ? item.split(/[?#]/)[0].split('/').filter(Boolean).pop() : item?.name
          )
          .filter(Boolean);
      }

      return names.length ? names.join(', ') : this.i18n.t('file.noFile');
    }
  },

  watch: {
    // A cleared model (reset, clear) empties the real input too, so picking the same file again fires `change`.
    modelValue(value: any) {
      const empty =
        value === null ||
        value === undefined ||
        value === '' ||
        (typeof value === 'object' && 'length' in value && value.length === 0);

      if (empty) {
        this.clearInput();
      }
    }
  },

  methods: {
    clearInput() {
      const input = this.$refs.fileInput as HTMLInputElement | undefined;

      if (input) {
        input.value = '';
      }
    },
    onPick(event: Event) {
      this.pickedNames = Array.from((event.target as HTMLInputElement).files || []).map(f => f.name);

      return this.isUploadMode ? this.handleUploadChange(event) : this.handleFileChange(event);
    },
    handleInput(value: any) {
      this.$emit('update:modelValue', value);
    },
    handleChange(value: any) {
      this.$emit('change', value);
    },
    async handleUploadChange(event: Event) {
      const files = Array.from((event.target as HTMLInputElement).files || []);

      if (!files.length) {
        return;
      }

      const upload = resolveUpload([
        (this as any)._installOptions,
        this.formUpload,
        {
          upload: this.upload,
          uploadUrl: this.uploadUrl,
          uploadHeaders: this.uploadHeaders,
          uploadData: this.uploadData
        }
      ] as any);
      const uploaded = [];

      for (const file of this.multiple ? files : files.slice(0, 1)) {
        const result = await this.startUpload(file, upload, this.fieldKey || this.name || '');

        if (!result) {
          break;
        }

        uploaded.push(result);
      }

      if (uploaded.length) {
        const value = this.multiple ? uploaded.map(r => r.url) : uploaded[0].url;

        this.$emit('uploaded', this.multiple ? uploaded : uploaded[0]);
        this.handleInput(value);
        this.handleChange(value);
      }

      if (this.uploadError) {
        this.$emit('error', this.uploadError);
      }

      // The model holds the url, not the file: let the same file be picked again (a retry, a re-upload).
      this.clearInput();
    },
    handleFileChange(event: Event) {
      const files = (event.target as HTMLInputElement).files;
      const value = this.multiple ? files : files?.[0];

      this.handleInput(value);
      this.handleChange(value);
    }
  }
});
</script>

<style scoped>
.efi-file-upload {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.efi-file-upload__pick {
  margin: 0;
  cursor: pointer;
}

.efi-file-upload__pick--disabled {
  opacity: 0.65;
  pointer-events: none;
}

.efi-file-upload__input:focus-visible + .efi-file-upload__pick {
  outline: 2px solid var(--efi-color-focus, var(--efi-host-color-focus, #86b7fe));
  outline-offset: 2px;
}

.efi-file-upload__name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.efi-file-upload-status {
  display: flex;
  flex: 1 0 100%;
  align-items: center;
  gap: 0.5rem;
}

.efi-file-upload__progress {
  width: 10rem;
  max-width: 100%;
  accent-color: var(--efi-color-primary, var(--efi-host-color-primary, #0d6efd));
}
</style>

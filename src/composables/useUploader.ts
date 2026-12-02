import { onBeforeUnmount, ref, type Ref } from 'vue';
import { isAbortError, normalizeUploadResult, type UploadedFile, type UploadFn } from '../utils/upload';

export interface Uploader {
  uploading: Ref<boolean>;
  /** Progress of the file now uploading, 0 to 100. */
  progress: Ref<number>;
  error: Ref<string>;
  /** Upload one file; resolves to `null` when cancelled or failed (the error is in `error`). */
  start: (file: File, upload: UploadFn, field: string) => Promise<UploadedFile | null>;
  /** Cancel the running upload: its AbortSignal fires. */
  cancel: () => void;
}

/** State of the upload of one input: progress, error, cancel, and the abort on unmount. */
export function useUploader(): Uploader {
  const uploading = ref(false);
  const progress = ref(0);
  const error = ref('');
  let controller: AbortController | null = null;

  const cancel = () => {
    controller?.abort();
  };

  const start: Uploader['start'] = async (file, upload, field) => {
    controller?.abort();
    const mine = new AbortController();

    controller = mine;
    uploading.value = true;
    progress.value = 0;
    error.value = '';

    try {
      const result = await upload(file, {
        field,
        signal: mine.signal,
        onProgress: percent => {
          if (controller === mine) {
            progress.value = Math.max(0, Math.min(100, Number(percent) || 0));
          }
        }
      });

      if (mine.signal.aborted) {
        return null;
      }

      return normalizeUploadResult(result);
    } catch (e) {
      if (!mine.signal.aborted && !isAbortError(e)) {
        error.value = e instanceof Error && e.message ? e.message : 'Upload failed';
      }

      return null;
    } finally {
      if (controller === mine) {
        uploading.value = false;
        controller = null;
      }
    }
  };

  onBeforeUnmount(cancel);

  return { uploading, progress, error, start, cancel };
}

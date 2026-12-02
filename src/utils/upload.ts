/**
 * File uploads, backend-agnostic.
 *
 * The contract is one function: `upload(file, { field, onProgress, signal }) => Promise<{ url, ... } | string>`.
 * Give it per field (`upload` prop / `options.upload` of the schema), per form (`options.upload`) or for the
 * app (install option `upload`): your S3 presigned URL flow, your GraphQL mutation, any client.
 *
 * Without it the inputs use `defaultUpload`: a multipart POST of the file (field `file`, plus `uploadData`)
 * to `uploadUrl` (default `/api/upload`) with `uploadHeaders`, through the app's `httpPost` when it gave one
 * (auth tokens, interceptors), else an XMLHttpRequest (upload progress).
 */

export const DEFAULT_UPLOAD_URL = '/api/upload';

export interface UploadContext {
  field: string;
  /** Progress of this file, 0 to 100. */
  onProgress: (percent: number) => void;
  /** Aborted when the user cancels or the field goes away: stop the request. */
  signal: AbortSignal;
}

export interface UploadedFile {
  url: string;
  [key: string]: unknown;
}

export type UploadFn = (file: File, ctx: UploadContext) => Promise<UploadedFile | string>;

/** The POST client of the host, used by the default upload: `(url, body, { headers, signal, onProgress }) => Promise<data>`; body is a FormData (uploads) or a JSON-able value (useHttp().post). */
export type HttpPostFn = (
  url: string,
  body: any,
  config: { headers?: Record<string, string>; signal?: AbortSignal; onProgress?: (percent: number) => void }
) => Promise<any>;

export interface UploadConfig {
  upload?: UploadFn | null;
  uploadUrl?: string | null;
  uploadHeaders?: Record<string, string> | (() => Record<string, string>) | null;
  uploadData?: Record<string, any> | null;
  httpPost?: HttpPostFn | null;
}

function abortError(): Error {
  const e = new Error('Upload aborted');

  e.name = 'AbortError';

  return e;
}

export function isAbortError(e: unknown): boolean {
  return Boolean(e) && (e as Error).name === 'AbortError';
}

/** What the server (or the client of the host) answered -> `{ url, ... }`. Throws when there is no url. */
export function normalizeUploadResult(result: unknown): UploadedFile {
  if (typeof result === 'string' && result) {
    return { url: result };
  }

  const r: any = result;
  const found = r?.url ?? r?.path ?? r?.data?.url ?? r?.data?.path;

  if (typeof found === 'string' && found) {
    return { ...(typeof r === 'object' ? r : {}), url: found };
  }

  throw new Error('Upload failed');
}

function headersOf(config: UploadConfig): Record<string, string> {
  const h = config.uploadHeaders;

  return (typeof h === 'function' ? h() : h) || {};
}

function formDataOf(file: File, config: UploadConfig): FormData {
  const body = new FormData();

  body.append('file', file);
  Object.entries(config.uploadData || {}).forEach(([key, value]) => {
    body.append(key, String(value));
  });

  return body;
}

function xhrPost(url: string, body: FormData, headers: Record<string, string>, ctx: UploadContext): Promise<any> {
  return new Promise((resolve, reject) => {
    if (ctx.signal.aborted) {
      reject(abortError());

      return;
    }

    const xhr = new XMLHttpRequest();

    xhr.open('POST', url);
    Object.entries(headers).forEach(([k, v]) => xhr.setRequestHeader(k, v));
    xhr.upload.onprogress = e => {
      if (e.lengthComputable) {
        ctx.onProgress((e.loaded / e.total) * 100);
      }
    };

    xhr.onload = () => {
      if (xhr.status < 200 || xhr.status >= 300) {
        reject(new Error('Upload failed'));

        return;
      }

      try {
        resolve(JSON.parse(xhr.responseText));
      } catch (e) {
        reject(new Error('Upload failed'));
      }
    };

    xhr.onerror = () => reject(new Error('Upload failed'));
    xhr.onabort = () => reject(abortError());

    ctx.signal.addEventListener('abort', () => xhr.abort(), { once: true });
    xhr.send(body);
  });
}

export async function defaultUpload(file: File, ctx: UploadContext, config: UploadConfig = {}): Promise<UploadedFile> {
  const url = config.uploadUrl || DEFAULT_UPLOAD_URL;
  const body = formDataOf(file, config);
  const headers = headersOf(config);
  let data: unknown;

  if (typeof config.httpPost === 'function') {
    data = await config.httpPost(url, body, { headers, signal: ctx.signal, onProgress: ctx.onProgress });
  } else if (typeof XMLHttpRequest !== 'undefined') {
    data = await xhrPost(url, body, headers, ctx);
  } else {
    const response = await fetch(url, { method: 'POST', body, headers, signal: ctx.signal });

    if (!response.ok) {
      throw new Error('Upload failed');
    }

    data = await response.json();
  }

  ctx.onProgress(100);

  return normalizeUploadResult(data);
}

/**
 * The upload function of a field: layers in order of priority (the last wins, undefined/null do not
 * override). An `upload` function is used as is; otherwise the default upload with the merged config.
 */
export function resolveUpload(layers: Array<UploadConfig | null | undefined>): UploadFn {
  const merged: UploadConfig = {};

  for (const layer of layers) {
    if (!layer) {
      continue;
    }

    for (const key of ['upload', 'uploadUrl', 'uploadHeaders', 'uploadData', 'httpPost'] as const) {
      if (layer[key] !== undefined && layer[key] !== null && layer[key] !== '') {
        (merged as any)[key] = layer[key];
      }
    }
  }

  if (typeof merged.upload === 'function') {
    return merged.upload;
  }

  return (file, ctx) => defaultUpload(file, ctx, merged);
}

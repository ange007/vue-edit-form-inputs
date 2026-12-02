import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import ImageInput from '../../../../src/components/inputs/image/index.vue';
import FileInput from '../../../../src/components/inputs/file/index.vue';
import { defaultUpload, normalizeUploadResult, resolveUpload } from '../../../../src/utils/upload';
import { useHttp } from '../../../../src/composables/useHttp';

// The upload contract: upload(file, { field, onProgress, signal }) => Promise<{ url } | string>,
// progress and cancel in the native inputs, and the default upload (the old /api/upload) with
// uploadUrl, headers and the httpPost of the host.

const image = () => new File(['x'], 'a.png', { type: 'image/png' });

async function choose(w: any, file: File) {
  const input = w.find('input[type="file"]');

  Object.defineProperty(input.element, 'files', { value: [file], configurable: true });
  await input.trigger('change');
}

class FakeXHR {
  static instances: FakeXHR[] = [];
  method = '';
  url = '';
  headers: Record<string, string> = {};
  body: any = null;
  status = 0;
  responseText = '';
  aborted = false;
  upload: { onprogress: ((e: any) => void) | null } = { onprogress: null };
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onabort: (() => void) | null = null;
  constructor() {
    FakeXHR.instances.push(this);
  }
  open(method: string, url: string) {
    this.method = method;
    this.url = url;
  }
  setRequestHeader(k: string, v: string) {
    this.headers[k] = v;
  }
  send(body: any) {
    this.body = body;
  }
  abort() {
    this.aborted = true;
    this.onabort?.();
  }
  respond(status: number, json: unknown) {
    this.status = status;
    this.responseText = JSON.stringify(json);
    this.onload?.();
  }
}

describe('ImageInput upload contract', () => {
  afterEach(() => vi.restoreAllMocks());

  it('calls upload(file, { field, onProgress, signal }) and emits the url it resolves with', async () => {
    const upload = vi.fn().mockResolvedValue({ url: 'https://cdn/x.png', id: 9 });
    const w = mount(ImageInput, { props: { mode: 'upload', upload, fieldKey: 'avatar', modelValue: '' } });
    const file = image();

    await choose(w, file);
    await flushPromises();

    expect(upload).toHaveBeenCalledTimes(1);
    const [passed, ctx] = upload.mock.calls[0];

    expect(passed).toBe(file);
    expect(ctx.field).toBe('avatar');
    expect(typeof ctx.onProgress).toBe('function');
    expect(ctx.signal).toBeInstanceOf(AbortSignal);
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['https://cdn/x.png']);
  });

  it('accepts a bare string result', async () => {
    const upload = vi.fn().mockResolvedValue('https://cdn/s.png');
    const w = mount(ImageInput, { props: { mode: 'upload', upload, modelValue: '' } });

    await choose(w, image());
    await flushPromises();
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['https://cdn/s.png']);
  });

  it('shows progress while uploading and the cancel button aborts the signal', async () => {
    let signal!: AbortSignal;
    let report!: (p: number) => void;
    const upload = vi.fn((_f: File, ctx: any) => {
      signal = ctx.signal;
      report = ctx.onProgress;

      return new Promise((_res, rej) =>
        ctx.signal.addEventListener('abort', () => {
          const e = new Error('aborted');

          e.name = 'AbortError';
          rej(e);
        })
      );
    });
    const w = mount(ImageInput, { props: { mode: 'upload', upload, modelValue: '' } });

    await choose(w, image());
    await flushPromises();

    const bar = w.find('progress');

    expect(bar.exists()).toBe(true);
    report(40);
    await flushPromises();
    expect(w.find('progress').attributes('value')).toBe('40');
    expect(w.text()).toContain('40%');

    const cancel = w.findAll('button').find(b => b.text() === 'Cancel')!;

    await cancel.trigger('click');
    await flushPromises();

    expect(signal.aborted).toBe(true);
    expect(w.find('progress').exists()).toBe(false);
    expect(w.emitted('update:modelValue')).toBeUndefined();
    expect(w.find('[role="alert"]').exists()).toBe(false);
  });

  it('unmounting aborts the running upload', async () => {
    let signal!: AbortSignal;
    const upload = vi.fn((_f: File, ctx: any) => {
      signal = ctx.signal;

      return new Promise(() => {});
    });
    const w = mount(ImageInput, { props: { mode: 'upload', upload, modelValue: '' } });

    await choose(w, image());
    expect(signal.aborted).toBe(false);
    w.unmount();
    expect(signal.aborted).toBe(true);
  });

  it('an upload failure shows the error and emits error', async () => {
    const upload = vi.fn().mockRejectedValue(new Error('quota exceeded'));
    const w = mount(ImageInput, { props: { mode: 'upload', upload, modelValue: '' } });

    await choose(w, image());
    await flushPromises();
    expect(w.find('[role="alert"]').text()).toBe('quota exceeded');
    expect(w.emitted('error')?.[0]).toEqual(['quota exceeded']);
  });

  it('the form-level and install-level upload are used when the field has none (field wins)', async () => {
    const installUpload = vi.fn().mockResolvedValue('install');
    const formUpload = vi.fn().mockResolvedValue('form');
    const fieldUpload = vi.fn().mockResolvedValue('field');
    const provide = { vueEditFormInputsOptions: { upload: installUpload } };

    const a = mount(ImageInput, { props: { mode: 'upload', modelValue: '' }, global: { provide } });

    await choose(a, image());
    await flushPromises();
    expect(a.emitted('update:modelValue')?.[0]).toEqual(['install']);

    const b = mount(ImageInput, {
      props: { mode: 'upload', modelValue: '', formUpload: { upload: formUpload } },
      global: { provide }
    });

    await choose(b, image());
    await flushPromises();
    expect(b.emitted('update:modelValue')?.[0]).toEqual(['form']);

    const c = mount(ImageInput, {
      props: { mode: 'upload', modelValue: '', upload: fieldUpload, formUpload: { upload: formUpload } },
      global: { provide }
    });

    await choose(c, image());
    await flushPromises();
    expect(c.emitted('update:modelValue')?.[0]).toEqual(['field']);
  });
});

describe('FileInput mode="upload"', () => {
  it('uploads on select, shows progress, cancels, and puts the url in the model', async () => {
    const upload = vi.fn().mockResolvedValue({ url: 'https://cdn/doc.pdf' });
    const w = mount(FileInput, { props: { mode: 'upload', upload, fieldKey: 'doc', modelValue: null } });
    const file = new File(['d'], 'doc.pdf', { type: 'application/pdf' });

    await choose(w, file);
    await flushPromises();

    expect(upload.mock.calls[0][0]).toBe(file);
    expect(upload.mock.calls[0][1].field).toBe('doc');
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['https://cdn/doc.pdf']);
    expect(w.emitted('change')?.[0]).toEqual(['https://cdn/doc.pdf']);
  });

  it('progress and cancel are surfaced', async () => {
    let signal!: AbortSignal;
    let report!: (p: number) => void;
    const upload = vi.fn((_f: File, ctx: any) => {
      signal = ctx.signal;
      report = ctx.onProgress;

      return new Promise(() => {});
    });
    const w = mount(FileInput, { props: { mode: 'upload', upload, modelValue: null } });

    await choose(w, new File(['d'], 'd.txt'));
    report(75);
    await flushPromises();
    expect(w.find('progress').attributes('value')).toBe('75');

    await w.find('button.efi-file-upload-cancel').trigger('click');
    expect(signal.aborted).toBe(true);
  });

  it('the default mode keeps the raw File in the model (unchanged)', async () => {
    const upload = vi.fn();
    const w = mount(FileInput, { props: { upload, modelValue: null } });
    const file = new File(['d'], 'd.txt');

    await choose(w, file);
    expect(upload).not.toHaveBeenCalled();
    expect(w.emitted('update:modelValue')?.[0]).toEqual([file]);
  });
});

describe('the default upload (the old /api/upload config)', () => {
  const realXhr = (globalThis as any).XMLHttpRequest;

  beforeEach(() => {
    FakeXHR.instances = [];
    (globalThis as any).XMLHttpRequest = FakeXHR;
  });
  afterEach(() => {
    (globalThis as any).XMLHttpRequest = realXhr;
  });

  it('without any config posts the file to /api/upload and reads url or path', async () => {
    const w = mount(ImageInput, { props: { mode: 'upload', modelValue: '' } });

    await choose(w, image());
    const xhr = FakeXHR.instances[0];

    expect(xhr.method).toBe('POST');
    expect(xhr.url).toBe('/api/upload');
    expect(xhr.body.get('file')).toBeInstanceOf(File);

    xhr.respond(200, { path: '/files/a.png' });
    await flushPromises();
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['/files/a.png']);
  });

  it('takes uploadUrl, uploadData and uploadHeaders from the props', async () => {
    const w = mount(ImageInput, {
      props: {
        mode: 'upload',
        modelValue: '',
        uploadUrl: '/files',
        uploadData: { folder: 'avatars' },
        uploadHeaders: { Authorization: 'Bearer t' }
      }
    });

    await choose(w, image());
    const xhr = FakeXHR.instances[0];

    expect(xhr.url).toBe('/files');
    expect(xhr.body.get('folder')).toBe('avatars');
    expect(xhr.headers.Authorization).toBe('Bearer t');
    xhr.respond(200, { url: 'u' });
    await flushPromises();
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['u']);
  });

  it('reports XHR upload progress', async () => {
    const w = mount(ImageInput, { props: { mode: 'upload', modelValue: '' } });

    await choose(w, image());
    FakeXHR.instances[0].upload.onprogress?.({ lengthComputable: true, loaded: 1, total: 4 });
    await flushPromises();
    expect(w.find('progress').attributes('value')).toBe('25');
  });

  it('aborting the signal aborts the XHR', async () => {
    const controller = new AbortController();
    const pending = defaultUpload(image(), { field: 'f', onProgress: () => {}, signal: controller.signal });

    controller.abort();
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
    expect(FakeXHR.instances[0].aborted).toBe(true);
  });

  it('a failed status rejects', async () => {
    const pending = defaultUpload(image(), { field: 'f', onProgress: () => {}, signal: new AbortController().signal });

    FakeXHR.instances[0].respond(500, {});
    await expect(pending).rejects.toThrow('Upload failed');
  });

  it('goes through the httpPost of the host when there is one', async () => {
    const httpPost = vi.fn().mockResolvedValue({ data: { url: 'via-host' } });
    const w = mount(ImageInput, {
      props: { mode: 'upload', modelValue: '', uploadUrl: '/u', uploadHeaders: { 'X-A': '1' } },
      global: { provide: { vueEditFormInputsOptions: { httpPost } } }
    });

    await choose(w, image());
    await flushPromises();

    expect(FakeXHR.instances).toHaveLength(0);
    expect(httpPost).toHaveBeenCalledTimes(1);
    const [url, body, config] = httpPost.mock.calls[0];

    expect(url).toBe('/u');
    expect(body.get('file')).toBeInstanceOf(File);
    expect(config.headers).toEqual({ 'X-A': '1' });
    expect(config.signal).toBeInstanceOf(AbortSignal);
    expect(typeof config.onProgress).toBe('function');
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['via-host']);
  });
});

describe('upload helpers', () => {
  it('normalizeUploadResult reads url, path, data.url and a string; throws without one', () => {
    expect(normalizeUploadResult('a')).toEqual({ url: 'a' });
    expect(normalizeUploadResult({ url: 'b', id: 1 })).toEqual({ url: 'b', id: 1 });
    expect(normalizeUploadResult({ path: 'c' }).url).toBe('c');
    expect(normalizeUploadResult({ data: { url: 'd' } }).url).toBe('d');
    expect(() => normalizeUploadResult({})).toThrow();
  });

  it('resolveUpload: the last layer wins and empty values do not override', async () => {
    const calls: string[] = [];
    const upload = resolveUpload([
      {
        upload: async () => {
          calls.push('install');
          return 'i';
        }
      },
      { upload: undefined, uploadUrl: '' }
    ]);

    expect(await upload(image(), { field: 'f', onProgress: () => {}, signal: new AbortController().signal })).toBe('i');
    expect(calls).toEqual(['install']);
  });
});

describe('useHttp().post', () => {
  it('goes through the installed httpPost', async () => {
    const httpPost = vi.fn().mockResolvedValue({ ok: true });
    let result: unknown;

    const Probe = defineComponent({
      setup() {
        const { post } = useHttp();

        post('/save', { a: 1 }).then(r => {
          result = r;
        });

        return () => h('div');
      }
    });

    mount(Probe, { global: { provide: { vueEditFormInputsOptions: { httpPost } } } });
    await flushPromises();

    expect(httpPost).toHaveBeenCalledWith('/save', { a: 1 }, expect.objectContaining({ headers: expect.any(Object) }));
    expect(result).toEqual({ ok: true });
  });
});

/**
 * Remote options, backend-agnostic.
 *
 * `optionsSource` says where the choices of a select come from and how a response becomes
 * `{ value, text }` options. It works per field (`options: { optionsSource: {...} }` in the schema, or
 * the `optionsSource` prop), per form (`options.optionsSource` of the form: mapping keys only) and for
 * the whole app (install option `optionsSource`: mapping keys only). The old keys (`searchUrl`,
 * `searchParams`, `dataUrls`, the injected `httpGet`) keep working as aliases.
 */

export type OptionAccessor<T> = string | ((item: any) => T);

export interface OptionsSourceContext {
  /** Key of the field that asks. */
  field?: string;
  /** The query parameters the request would carry (without the typed query). */
  params: Record<string, any>;
  /** Aborted when a newer query replaces this one, or the field goes away. */
  signal: AbortSignal;
}

export interface OptionsSource {
  /** GET endpoint; goes through the host's `httpGet` when there is one, otherwise `fetch`. */
  url?: string;
  /** Query parameters of the request. */
  params?: Record<string, any>;
  /**
   * Your own loader instead of `url`: REST with a custom client, GraphQL, anything. `query` is what the
   * user typed (`''` for the initial load).
   */
  fetch?: (query: string, ctx: OptionsSourceContext) => Promise<any>;
  /** Response -> list of items. Default: accepts `[...]`, `{ data: [...] }`, `{ data: { data: [...] } }`, `{ items: [...] }`. */
  extract?: (response: any) => any[];
  /** Where the option value is in an item: a property name or a function. Default: `value`, then `id`. */
  value?: OptionAccessor<any>;
  /** Where the option text is in an item: a property name or a function. Default: `text`, `label`, `name`, `title`. */
  text?: OptionAccessor<string>;
  /** Name of the query parameter that carries the typed query (url mode). Default `q`. */
  queryParam?: string;
  /** Debounce of the typed query in ms. Default: the select's `debounceDelay` (350). */
  debounce?: number;
}

export type HttpGetFn = (url: string, params: Record<string, any>, opts?: { signal?: AbortSignal }) => Promise<any>;

const EXTRACT_KEYS = ['data', 'items', 'results'];

function isPlainObject(value: unknown): value is Record<string, any> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function dig(value: unknown, depth: number): any[] | null {
  if (Array.isArray(value)) {
    return value;
  }

  if (depth >= 3 || !isPlainObject(value)) {
    return null;
  }

  for (const key of EXTRACT_KEYS) {
    if (key in value) {
      const found = dig(value[key], depth + 1);

      if (found) {
        return found;
      }
    }
  }

  return null;
}

/** The default `extract`: `[...]`, `{ data: [...] }`, `{ data: { data: [...] } }`, `{ items: [...] }` (also `results`). */
export function defaultExtract(response: unknown): any[] {
  return dig(response, 0) ?? [];
}

function read<T>(item: any, accessor: OptionAccessor<T> | undefined): T | undefined {
  if (typeof accessor === 'function') {
    return accessor(item);
  }

  if (typeof accessor === 'string' && accessor) {
    return item?.[accessor];
  }

  return undefined;
}

/** One response item -> `{ value, text, ... }`. Other keys of an object item (`disabled`, `html`, ...) are kept. */
export function mapOption(item: any, source?: Pick<OptionsSource, 'value' | 'text'>): Record<string, any> {
  if (item === null || item === undefined) {
    return { value: item, text: '' };
  }

  if (typeof item !== 'object') {
    return { value: item, text: String(item) };
  }

  let value = read(item, source?.value);

  if (value === undefined) {
    value = item.value !== undefined ? item.value : item.id !== undefined ? item.id : item;
  }

  let text: any = read(item, source?.text);

  if (text === undefined || text === null) {
    text = item.text ?? item.label ?? item.name ?? item.title;
  }

  if (text === undefined || text === null) {
    text = typeof value === 'object' ? '' : String(value);
  }

  return { ...item, value, text: String(text) };
}

export function mapOptions(items: unknown, source?: Pick<OptionsSource, 'value' | 'text'>): Record<string, any>[] {
  return Array.isArray(items) ? items.map(item => mapOption(item, source)) : [];
}

/** The keys that make sense on every layer: how a response becomes options. */
export function mappingOnly(source: OptionsSource | null | undefined): OptionsSource {
  const out: OptionsSource = {};

  if (!isPlainObject(source)) {
    return out;
  }

  for (const key of ['extract', 'value', 'text', 'queryParam', 'debounce'] as const) {
    if (source[key] !== undefined) {
      (out as any)[key] = source[key];
    }
  }

  return out;
}

/** Layers in order of priority (the last wins); undefined keys do not override. */
export function resolveOptionsSource(layers: Array<OptionsSource | null | undefined>): OptionsSource {
  const out: Record<string, any> = {};

  for (const layer of layers) {
    if (!isPlainObject(layer)) {
      continue;
    }

    for (const [key, value] of Object.entries(layer)) {
      if (value !== undefined) {
        out[key] = value;
      }
    }
  }

  return out as OptionsSource;
}

function withQuery(url: string, params: Record<string, any>): string {
  const qs = new URLSearchParams();

  Object.entries(params).forEach(([k, v]) => qs.set(k, String(v)));
  const text = qs.toString();

  if (!text) {
    return url;
  }

  return url + (url.includes('?') ? '&' : '?') + text;
}

export interface LoadOptionsArgs {
  query?: string;
  httpFn?: HttpGetFn | null;
  signal?: AbortSignal;
  field?: string;
  /** Pass `{ signal }` as the third argument of the host's `httpGet` (the old keys call it with two). */
  signalToHttp?: boolean;
}

async function nativeGet(url: string, params: Record<string, any>, signal: AbortSignal): Promise<unknown> {
  const res = await fetch(withQuery(url, params), { signal });

  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }

  return res.json();
}

/**
 * Ask the source: returns the pending raw response (a promise the caller awaits itself, so a host client
 * answering in one tick shows its options in one tick), or null when the source has nothing to ask.
 * Rejects on a network error (the caller decides).
 */
export function requestOptions(source: OptionsSource, args: LoadOptionsArgs = {}): Promise<unknown> | null {
  const query = args.query ?? '';
  const signal = args.signal ?? new AbortController().signal;
  const params: Record<string, any> = { ...(source.params || {}) };

  if (typeof source.fetch === 'function') {
    return source.fetch(query, { field: args.field, params, signal });
  }

  if (!source.url) {
    return null;
  }

  if (query) {
    params[source.queryParam || 'q'] = query;
  }

  if (args.httpFn) {
    return args.signalToHttp ? args.httpFn(source.url, params, { signal }) : args.httpFn(source.url, params);
  }

  return nativeGet(source.url, params, signal);
}

/** A raw response -> mapped options (the source's `extract`, or the default one, then `value` / `text`). */
export function optionsFromResponse(source: OptionsSource, response: unknown): Record<string, any>[] {
  const items = typeof source.extract === 'function' ? source.extract(response) : defaultExtract(response);

  return mapOptions(items, source);
}

/** Request, extract and map the options of one source. */
export async function loadOptions(source: OptionsSource, args: LoadOptionsArgs = {}): Promise<Record<string, any>[]> {
  const pending = requestOptions(source, args);

  return pending ? optionsFromResponse(source, await pending) : [];
}

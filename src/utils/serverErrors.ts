/**
 * Server validation errors in any wire format -> `{ fieldPath: string[] }`.
 *
 * `setErrors(error)` hands whatever the host caught to an `errorAdapter`. An adapter answers with the
 * field errors, or `null` when the value is not a validation error (a network error, a 500, an `Error`):
 * nothing is shown then and the held errors stay. Keys are field paths (`email`, `address.city`,
 * `rows.1.cell`); a key no field renders is shown as a form-level message (`unassignedErrors`). An error
 * that names no field has the key `''` (form level).
 *
 * Built in: `laravelErrors` (the default), `jsonApiErrors`, `problemDetailsErrors`, `issuesErrors`.
 */
export type ServerFieldErrors = Record<string, string[]>;

/** `(error) => { fieldPath: [messages] } | null`; `null` = "not a validation error". */
export type ServerErrorAdapter = (error: unknown, ...rest: unknown[]) => ServerFieldErrors | null;

const isObject = (v: unknown): v is Record<string, any> => !!v && typeof v === 'object' && !Array.isArray(v);

const isPlainObject = (v: unknown): v is Record<string, any> => {
  if (!isObject(v)) {
    return false;
  }

  const proto = Object.getPrototypeOf(v);

  return proto === Object.prototype || proto === null;
};

/** The places a body can sit: the value itself, `.data` (a response), `.response.data` (an Axios error). */
const bodiesOf = (e: unknown): any[] => {
  if (!isObject(e)) {
    return [];
  }

  const found: any[] = [e];

  if (isObject(e.data)) {
    found.push(e.data);
  }

  if (isObject(e.response) && isObject(e.response.data)) {
    found.push(e.response.data);
  }

  return found;
};

/** Add one message under a key (the message list is created on first use; empty messages are dropped). */
function put(out: ServerFieldErrors, key: string, message: unknown): void {
  const text = message === undefined || message === null ? '' : String(message);

  if (text === '') {
    return;
  }

  (out[key] = out[key] || []).push(text);
}

/** `Items[0].Name` / `a.b` -> `Items.0.Name` / `a.b`. */
const dotted = (name: string): string => name.replace(/\[(\w+)\]/g, '.$1').replace(/^\./, '');

/** A JSON Pointer (`/data/attributes/a/0/b`) -> `a.0.b` (`/data/attributes` and `/data/relationships` dropped, `~1` `~0` unescaped). */
function pointerToPath(pointer: string): string {
  const segments = pointer
    .split('/')
    .filter((s, i) => !(i === 0 && s === ''))
    .map(s => s.replace(/~1/g, '/').replace(/~0/g, '~'));

  if (segments[0] === 'data' && (segments[1] === 'attributes' || segments[1] === 'relationships')) {
    segments.splice(0, 2);
  } else if (segments[0] === 'data') {
    segments.splice(0, 1);
  }

  return segments.join('.');
}

/** Laravel 422 body: `{ message, errors: { field: [...], ... } }`. */
const isLaravelErrorBody = (v: any): boolean => isObject(v) && isObject(v.errors) && !Array.isArray(v.errors);

/**
 * A `{ field: message | [messages] }` map and nothing else. An Error, an Axios error or a response (own
 * fields such as `name`, `message`, `code` are strings, `config`/`headers`/`status` are not) is not a field
 * map. A lone string `message` is an error body (`{ message: 'Server Error' }`), not a field named "message".
 */
const isFieldMap = (v: unknown): v is Record<string, any> => {
  if (!isPlainObject(v)) {
    return false;
  }

  const entries = Object.entries(v);

  // `{}` is a map too: setErrors({}) clears the server errors.
  if (entries.length === 1 && entries[0][0] === 'message' && typeof entries[0][1] === 'string') {
    return false;
  }

  return entries.every(
    ([, msgs]) => typeof msgs === 'string' || (Array.isArray(msgs) && msgs.every(m => typeof m === 'string'))
  );
};

/**
 * Laravel (the default adapter): a body `{ errors }`, a response `{ data: { errors } }`, an Axios-style
 * error `{ response: { data: { errors } } }`, a plain `{ field: message | [messages] }` map, or - as a
 * second argument - the map (or a body holding it) itself.
 */
export const laravelErrors: ServerErrorAdapter = (error, ...rest) => {
  if (!error || typeof error !== 'object') {
    return null;
  }

  const e: any = error;

  if (isLaravelErrorBody(e)) {
    return e.errors;
  }

  if (isLaravelErrorBody(e.data)) {
    return e.data.errors;
  }

  if (e.response && isLaravelErrorBody(e.response.data)) {
    return e.response.data.errors;
  }

  // Second arg: the `errors` object (or a body holding it) itself.
  if (rest.length > 0 && rest[0] && typeof rest[0] === 'object') {
    if (isLaravelErrorBody(rest[0])) {
      return (rest[0] as any).errors;
    }

    return isFieldMap(rest[0]) ? rest[0] : null;
  }

  // Otherwise the object IS the `{ field: [...] }` map.
  return isFieldMap(e) ? e : null;
};

/**
 * JSON:API error document: `{ errors: [{ source: { pointer: '/data/attributes/email' }, detail, title }] }`.
 * The pointer becomes the field path (`/data/attributes/address/city` -> `address.city`); the message is
 * `detail`, else `title`. An error without a pointer is a form-level message (key `''`).
 */
export const jsonApiErrors: ServerErrorAdapter = error => {
  for (const body of bodiesOf(error)) {
    if (!Array.isArray(body.errors)) {
      continue;
    }

    const items = body.errors.filter(isObject);

    // `errors: []` is an (empty) JSON:API document: it clears. Laravel's `errors` is an object, never an array.
    if (items.length !== body.errors.length) {
      continue;
    }

    const looksJsonApi = items.every(
      it => 'source' in it || 'detail' in it || 'title' in it || 'status' in it || 'code' in it
    );

    if (!looksJsonApi) {
      continue;
    }

    const out: ServerFieldErrors = {};

    for (const item of items) {
      const pointer = isObject(item.source) && typeof item.source.pointer === 'string' ? item.source.pointer : '';

      put(out, pointer ? pointerToPath(pointer) : '', item.detail !== undefined ? item.detail : item.title);
    }

    return out;
  }

  return null;
};

/**
 * Problem details (RFC 7807, RFC 9457 `errors`): `invalid-params: [{ name, reason }]`, an `errors` map
 * (`{ Field: [messages] }`, ASP.NET ProblemDetails) or an `errors` array of `{ pointer | name | field,
 * detail | reason | message }`. Names like `Items[0].Name` become `Items.0.Name`; a JSON pointer becomes a
 * dotted path. A problem with no field errors (a 500, a 401) is not a validation error: `null`.
 */
export const problemDetailsErrors: ServerErrorAdapter = error => {
  for (const body of bodiesOf(error)) {
    const out: ServerFieldErrors = {};
    const params = body['invalid-params'] || body.invalidParams || body.invalid_params;
    let found = false;

    if (Array.isArray(params)) {
      found = true;

      for (const p of params.filter(isObject)) {
        const name =
          typeof p.name === 'string' ? p.name : typeof p.pointer === 'string' ? pointerToPath(p.pointer) : '';

        put(out, dotted(name), p.reason !== undefined ? p.reason : p.detail !== undefined ? p.detail : p.message);
      }
    }

    if (isPlainObject(body.errors) && ('title' in body || 'status' in body || 'type' in body)) {
      found = true;

      for (const [name, msgs] of Object.entries(body.errors)) {
        for (const m of Array.isArray(msgs) ? msgs : [msgs]) {
          put(out, dotted(name), m);
        }
      }
    } else if (Array.isArray(body.errors) && body.errors.every((it: any) => isObject(it) && !isObject(it.source))) {
      found = true;

      for (const it of body.errors.filter(isObject)) {
        const name =
          typeof it.pointer === 'string'
            ? pointerToPath(it.pointer)
            : dotted(String(it.name !== undefined ? it.name : it.field !== undefined ? it.field : ''));

        put(out, name, it.detail !== undefined ? it.detail : it.reason !== undefined ? it.reason : it.message);
      }
    }

    if (found) {
      return out;
    }
  }

  return null;
};

const issuePath = (path: unknown): string => {
  if (!Array.isArray(path)) {
    return typeof path === 'string' ? dotted(path) : '';
  }

  return path.map(seg => (isObject(seg) && 'key' in seg ? String((seg as any).key) : String(seg))).join('.');
};

/**
 * Issues of zod (`ZodError`, `safeParse().error`, `error.issues`), valibot, arktype or any Standard Schema:
 * `{ issues: [{ path: ['address', 'rows', 1, 'city'], message }] }` -> `address.rows.1.city`. A path element may
 * be `{ key }`. An issue with an empty path is a form-level message (key `''`). A bare array of issues works too.
 */
export const issuesErrors: ServerErrorAdapter = error => {
  const candidates: any[] = [];

  if (Array.isArray(error)) {
    candidates.push({ issues: error });
  }

  for (const body of bodiesOf(error)) {
    candidates.push(body);

    if (isObject(body.error)) {
      candidates.push(body.error);
    }
  }

  for (const c of candidates) {
    const issues = Array.isArray(c.issues) ? c.issues : null;

    if (!issues || !issues.every((i: any) => isObject(i) && typeof i.message === 'string')) {
      continue;
    }

    const out: ServerFieldErrors = {};

    for (const issue of issues) {
      put(out, issuePath(issue.path), issue.message);
    }

    return out;
  }

  return null;
};

/** The adapters a host may hand over as `errorAdapter`: one, or a list (the first that answers wins). */
export type ErrorAdapterOption = ServerErrorAdapter | ServerErrorAdapter[] | null | undefined;

/**
 * Run `adapter` (default: `laravelErrors`) on what the host caught. An adapter that throws counts as "not a
 * validation error". A result that is not a `{ path: messages }` object is ignored.
 */
export function adaptServerErrors(
  adapter: ErrorAdapterOption,
  error: unknown,
  rest: unknown[] = []
): ServerFieldErrors | null {
  const list = Array.isArray(adapter) ? adapter : [adapter || laravelErrors];

  for (const fn of list) {
    if (typeof fn !== 'function') {
      continue;
    }

    let result: ServerFieldErrors | null = null;

    try {
      result = fn(error, ...rest);
    } catch {
      result = null;
    }

    if (isObject(result)) {
      return result;
    }
  }

  return null;
}

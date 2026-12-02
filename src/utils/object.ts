/**
 * Small, tree-shakeable replacements for the few lodash-es functions the library needs.
 * Every function is pure at module level (no top-level statements), so a bundler can drop what a
 * consumer does not import. They are written for JSON-like form data and schema objects.
 */

const tagOf = (value: unknown): string => Object.prototype.toString.call(value);

const isObjectLike = (value: unknown): value is Record<string, any> => value !== null && typeof value === 'object';

/** A literal / `Object.create(null)` object (also across realms), not a class instance. */
const isPlainObject = (value: unknown): value is Record<string, any> => {
  if (!isObjectLike(value) || tagOf(value) !== '[object Object]') {
    return false;
  }

  const proto = Object.getPrototypeOf(value);

  return proto === null || Object.getPrototypeOf(proto) === null;
};

/** Keys that would let a path or a merged source write onto the prototype chain. */
const isUnsafeKey = (key: string): boolean => key === '__proto__' || key === 'constructor' || key === 'prototype';

/** SameValueZero: NaN equals NaN, 0 equals -0. */
const sameValueZero = (a: unknown, b: unknown): boolean => a === b || (a !== a && b !== b);

/**
 * Deep copy of arrays, plain objects, class instances (prototype kept), Date, RegExp, Map and Set.
 * Functions, File/Blob and other host objects are kept BY REFERENCE (lodash returns `{}` for them at
 * the top level, the call sites never pass one there). Circular references are preserved.
 */
export function cloneDeep<T>(value: T): T {
  return cloneValue(value, new WeakMap());
}

function cloneValue(value: any, seen: WeakMap<WeakKey, any>): any {
  if (!isObjectLike(value)) {
    return value;
  }

  if (seen.has(value)) {
    return seen.get(value);
  }

  const tag = tagOf(value);
  let copy: any;

  if (Array.isArray(value)) {
    copy = new Array(value.length);
    seen.set(value, copy);

    for (let i = 0; i < value.length; i++) {
      if (i in value) {
        copy[i] = cloneValue(value[i], seen);
      }
    }

    return copy;
  }

  if (tag === '[object Date]') {
    return new Date(value.getTime());
  }

  if (tag === '[object RegExp]') {
    const re = new RegExp(value.source, value.flags);

    re.lastIndex = value.lastIndex;

    return re;
  }

  if (tag === '[object Map]') {
    copy = new Map();
    seen.set(value, copy);
    value.forEach((v: any, k: any) => copy.set(cloneValue(k, seen), cloneValue(v, seen)));

    return copy;
  }

  if (tag === '[object Set]') {
    copy = new Set();
    seen.set(value, copy);
    value.forEach((v: any) => copy.add(cloneValue(v, seen)));

    return copy;
  }

  if (tag !== '[object Object]') {
    return value;
  }

  copy = Object.create(Object.getPrototypeOf(value));
  seen.set(value, copy);

  for (const key of Object.keys(value)) {
    copy[key] = cloneValue(value[key], seen);
  }

  return copy;
}

/**
 * Deep structural equality: NaN equals NaN, Date by time, RegExp by source and flags, Map and Set by
 * content, arrays by index, objects by own enumerable keys and constructor. Anything else (functions,
 * File/Blob) is equal only by reference.
 */
export function isEqual(a: unknown, b: unknown): boolean {
  return equalValues(a, b, new WeakMap());
}

function equalValues(a: any, b: any, seen: WeakMap<WeakKey, WeakKey>): boolean {
  if (sameValueZero(a, b)) {
    return true;
  }

  if (!isObjectLike(a) || !isObjectLike(b)) {
    return false;
  }

  const tag = tagOf(a);

  if (tag !== tagOf(b)) {
    return false;
  }

  if (seen.get(a) === b) {
    return true;
  }

  seen.set(a, b);

  if (Array.isArray(a)) {
    if (a.length !== b.length) {
      return false;
    }

    for (let i = 0; i < a.length; i++) {
      if (!equalValues(a[i], b[i], seen)) {
        return false;
      }
    }

    return true;
  }

  if (tag === '[object Date]') {
    return sameValueZero(a.getTime(), b.getTime());
  }

  if (tag === '[object RegExp]') {
    return String(a) === String(b);
  }

  if (tag === '[object Map]') {
    if (a.size !== b.size) {
      return false;
    }

    for (const [k, v] of a as Map<any, any>) {
      if (!b.has(k) || !equalValues(v, b.get(k), seen)) {
        return false;
      }
    }

    return true;
  }

  if (tag === '[object Set]') {
    if (a.size !== b.size) {
      return false;
    }

    for (const v of a as Set<any>) {
      if (!b.has(v)) {
        return false;
      }
    }

    return true;
  }

  if (tag !== '[object Object]' || Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) {
    return false;
  }

  const keys = Object.keys(a);

  if (keys.length !== Object.keys(b).length) {
    return false;
  }

  for (const key of keys) {
    if (!Object.prototype.hasOwnProperty.call(b, key) || !equalValues(a[key], b[key], seen)) {
      return false;
    }
  }

  return true;
}

/** `a.b[0].c` or `['a', 'b']` to its segments. */
const toPath = (path: string | readonly (string | number)[]): string[] =>
  Array.isArray(path) ? path.map(String) : String(path).match(/[^.[\]]+/g) || [];

/** A string that is itself a key of the object (`{ 'a.b': 1 }`) is read/written as that key, as lodash does. */
const resolvePath = (object: any, path: string | readonly (string | number)[]): string[] =>
  typeof path === 'string' && object != null && path in Object(object) ? [path] : toPath(path);

/** Value at a dotted/bracket path (or array path); `defaultValue` when the result is `undefined`. */
export function get(object: any, path: string | readonly (string | number)[], defaultValue?: any): any {
  const segments = resolvePath(object, path);
  let current = object;

  for (const segment of segments) {
    if (current == null) {
      return defaultValue;
    }

    current = current[segment];
  }

  return current === undefined ? defaultValue : current;
}

/** Writes `value` at a dotted/bracket path, creating missing parents (an array when the next segment is an index). Mutates and returns `object`. */
export function set<T extends Record<string, unknown>>(
  object: T,
  path: string | readonly (string | number)[],
  value: any
): T {
  if (!isObjectLike(object)) {
    return object;
  }

  const segments = resolvePath(object, path);
  let current: any = object;

  for (let i = 0; i < segments.length; i++) {
    const key = segments[i];

    if (isUnsafeKey(key)) {
      return object;
    }

    if (i === segments.length - 1) {
      current[key] = value;
    } else {
      if (!isObjectLike(current[key]) && typeof current[key] !== 'function') {
        current[key] = /^(?:0|[1-9]\d*)$/.test(segments[i + 1]) ? [] : {};
      }

      current = current[key];
    }
  }

  return object;
}

/** Shallow copy of the listed keys that exist on `object` (own or inherited). */
export function pick<T extends Record<string, unknown>>(object: T, keys: readonly string[]): Partial<T> {
  const result: Record<string, any> = {};

  for (const key of keys) {
    if (object != null && key in Object(object)) {
      result[key] = (object as any)[key];
    }
  }

  return result as Partial<T>;
}

type MergeCustomizer = (objValue: any, srcValue: any, key: string) => any;

function assignMerged(target: any, key: string, value: any): void {
  if ((value !== undefined && !sameValueZero(target[key], value)) || (value === undefined && !(key in target))) {
    target[key] = value;
  }
}

function mergeInto(target: any, source: any, customizer?: MergeCustomizer): void {
  // for..in, like lodash: inherited enumerable keys of the source count too.
  for (const key in source) {
    if (key === '__proto__') {
      continue;
    }

    const srcValue = source[key];
    // lodash's safeGet: an inherited `constructor` function is never a merge target (prototype pollution)
    const objValue = key === 'constructor' && typeof target[key] === 'function' ? undefined : target[key];
    let newValue = customizer ? customizer(objValue, srcValue, key) : undefined;

    if (newValue === undefined) {
      if (Array.isArray(srcValue) || isPlainObject(srcValue)) {
        // Arrays merge BY INDEX and never shrink; plain objects recurse. Both are copied, not shared.
        newValue = Array.isArray(srcValue)
          ? Array.isArray(objValue)
            ? objValue
            : []
          : isObjectLike(objValue)
            ? objValue
            : Object.create(Object.getPrototypeOf(srcValue));
        mergeInto(newValue, srcValue, customizer);
      } else {
        // Primitives, Date, File, functions, class instances: taken as they are (an `undefined` only fills a missing key).
        newValue = srcValue;
      }
    }

    assignMerged(target, key, newValue);
  }
}

/**
 * Deep-merges the sources into `target` (mutated and returned). Plain objects recurse, arrays merge
 * by index, `undefined` source values do not overwrite, everything else is assigned as is.
 */
export function merge<T extends Record<string, unknown>>(target: T, ...sources: any[]): any {
  for (const source of sources) {
    if (source != null) {
      mergeInto(target, source);
    }
  }

  return target;
}

/**
 * Like `merge`; `customizer(objValue, srcValue, key)` runs for every source value and, when it returns
 * something other than `undefined`, that value is assigned as is (no recursion, no copy).
 */
export function mergeWith(target: any, ...args: any[]): any {
  const customizer: MergeCustomizer = args.pop();

  for (const source of args) {
    if (source != null) {
      mergeInto(target, source, customizer);
    }
  }

  return target;
}

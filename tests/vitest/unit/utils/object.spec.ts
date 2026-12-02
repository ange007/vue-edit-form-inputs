import { describe, it, expect } from 'vitest';
import * as _ from 'lodash-es';
import { cloneDeep, isEqual, get, set, pick, merge, mergeWith } from '../../../../src/utils/object';

const arrayWins = (_objValue: any, srcValue: any) => (Array.isArray(srcValue) ? srcValue : undefined);

describe('utils/object parity with lodash-es', () => {
  const date = new Date(2024, 1, 3);
  const fn = () => 1;
  const blob = new Blob(['x']);

  describe('isEqual', () => {
    class A {
      x = 1;
    }

    const table: Array<[string, any, any]> = [
      ['primitives', 1, 1],
      ['different primitives', 1, '1'],
      ['NaN', NaN, NaN],
      ['0 and -0', 0, -0],
      ['null and undefined', null, undefined],
      ['equal objects', { a: 1, b: { c: [1, 2] } }, { b: { c: [1, 2] }, a: 1 }],
      ['different nested', { a: { b: 1 } }, { a: { b: 2 } }],
      ['missing key', { a: 1 }, { a: 1, b: undefined }],
      ['array order', [1, 2], [2, 1]],
      ['array length', [1], [1, 2]],
      ['array vs object', [], {}],
      ['dates equal', new Date(5), new Date(5)],
      ['dates different', new Date(5), new Date(6)],
      ['invalid dates', new Date(NaN), new Date(NaN)],
      ['regexp', /a/g, /a/g],
      ['regexp flags', /a/g, /a/i],
      ['maps', new Map([['a', { x: 1 }]]), new Map([['a', { x: 1 }]])],
      ['maps different', new Map([['a', 1]]), new Map([['a', 2]])],
      ['sets', new Set([1, 2]), new Set([2, 1])],
      ['sets different', new Set([1]), new Set([2])],
      ['same function', fn, fn],
      ['different functions', () => 1, () => 1],
      ['same blob', blob, blob],
      ['different blobs', new Blob(['x']), new Blob(['x'])],
      ['class vs plain', new A(), { x: 1 }],
      ['empty string and 0', '', 0]
    ];

    it.each(table)('%s', (_name, a, b) => {
      expect(isEqual(a, b)).toBe(_.isEqual(a, b));
      expect(isEqual(b, a)).toBe(_.isEqual(b, a));
    });

    it('handles circular references', () => {
      const a: any = { n: 1 };
      const b: any = { n: 1 };

      a.self = a;
      b.self = b;

      expect(isEqual(a, b)).toBe(true);
    });
  });

  describe('cloneDeep', () => {
    it('copies nested data and keeps it independent', () => {
      const src = { a: [1, { b: 2 }], c: { d: date }, e: null, f: undefined, g: NaN };
      const copy = cloneDeep(src);

      expect(copy).toEqual(_.cloneDeep(src));
      expect(copy).not.toBe(src);
      expect(copy.a).not.toBe(src.a);
      expect(copy.a[1]).not.toBe(src.a[1]);
      expect(copy.c.d).not.toBe(date);
      expect(copy.c.d.getTime()).toBe(date.getTime());
      expect('f' in copy).toBe(true);
    });

    it('keeps functions and File/Blob values by reference, like lodash', () => {
      const src = { fn, blob, nested: { fn } };
      const copy = cloneDeep(src);
      const ref = _.cloneDeep(src);

      expect(copy.fn).toBe(fn);
      expect(copy.nested.fn).toBe(fn);
      expect(copy.blob).toBe(blob);
      expect(ref.fn).toBe(fn);
      expect(ref.blob).toBe(blob);
    });

    it('copies Map, Set, RegExp and class instances with their prototype', () => {
      class Box {
        constructor(public v: any) {}
      }

      const src = { m: new Map([['a', { x: 1 }]]), s: new Set([1]), r: /a/gi, box: new Box({ y: 1 }) };
      const copy = cloneDeep(src);

      expect(copy.m).toEqual(src.m);
      expect(copy.m.get('a')).not.toBe(src.m.get('a'));
      expect(copy.s).toEqual(src.s);
      expect(copy.r.flags).toBe('gi');
      expect(copy.box).toBeInstanceOf(Box);
      expect(copy.box.v).not.toBe(src.box.v);
      expect(copy.box).toEqual(_.cloneDeep(src.box));
    });

    it('preserves circular references and sparse arrays', () => {
      const a: any = { n: 1 };

      a.self = a;

      const copy = cloneDeep(a);

      expect(copy.self).toBe(copy);
      expect(copy).not.toBe(a);
      // eslint-disable-next-line no-sparse-arrays
      expect(cloneDeep([1, , 3]).length).toBe(3);
    });

    it('returns primitives and undefined as they are', () => {
      expect(cloneDeep(undefined)).toBeUndefined();
      expect(cloneDeep(null)).toBeNull();
      expect(cloneDeep(5)).toBe(5);
      expect(cloneDeep('x')).toBe('x');
    });
  });

  describe('get', () => {
    const data = { a: { b: [{ c: 1 }, { c: 2 }] }, 'x.y': 'flat', n: null, z: 0, u: undefined };
    const paths: Array<string | string[]> = [
      'a.b[1].c',
      'a.b.0.c',
      ['a', 'b', '1', 'c'],
      'x.y',
      'a.missing.deep',
      'n.k',
      'z',
      'u',
      'a'
    ];

    it.each(paths)('path %j', path => {
      expect(get(data, path)).toEqual(_.get(data, path));
      expect(get(data, path, 'dflt')).toEqual(_.get(data, path, 'dflt'));
    });

    it('is safe on null and undefined roots', () => {
      expect(get(null, 'a.b')).toBeUndefined();
      expect(get(undefined, 'a', 5)).toBe(5);
    });
  });

  describe('set', () => {
    it('creates objects, and arrays for numeric next keys, like lodash', () => {
      for (const path of ['a.b.c', 'a[0].b', 'a.0.b', 'list.2', ['p', 'q']] as Array<string | string[]>) {
        const mine = set({}, path, 7);
        const ref = _.set({}, path, 7);

        expect(mine).toEqual(ref);
        expect(JSON.stringify(mine)).toBe(JSON.stringify(ref));
      }
    });

    it('keeps existing siblings and mutates the target', () => {
      const target: any = { a: { keep: 1 } };

      expect(set(target, 'a.b', 2)).toBe(target);
      expect(target).toEqual({ a: { keep: 1, b: 2 } });
    });

    it('replaces a non-object parent', () => {
      expect(set({ a: 5 }, 'a.b', 1)).toEqual(_.set({ a: 5 }, 'a.b', 1));
    });

    it('does not pollute the prototype', () => {
      set({}, '__proto__.polluted', 1);
      set({}, 'constructor.prototype.polluted', 1);
      expect(({} as any).polluted).toBeUndefined();
    });
  });

  describe('pick', () => {
    it('picks existing keys only, shallowly', () => {
      const src = { a: { n: 1 }, b: 2, 'c.d': 3, u: undefined };
      const keys = ['a', 'c.d', 'missing', 'u'];

      expect(pick(src, keys)).toEqual(_.pick(src, keys));
      expect('u' in pick(src, keys)).toBe('u' in _.pick(src, keys));
      expect(pick(src, keys).a).toBe(src.a);
    });
  });

  describe('merge', () => {
    const cases: Array<[string, any[]]> = [
      [
        'nested objects',
        [
          { a: { x: 1 }, b: 1 },
          { a: { y: 2 }, c: 3 }
        ]
      ],
      ['arrays merge by index and never shrink', [{ l: ['a', 'b', 'c'] }, { l: ['z'] }]],
      ['array of objects by index', [{ l: [{ a: 1 }, { b: 2 }] }, { l: [{ c: 3 }] }]],
      [
        'undefined source does not overwrite',
        [
          { a: 1, b: 2 },
          { a: undefined, b: null }
        ]
      ],
      ['undefined fills a missing key', [{}, { a: undefined }]],
      ['null overwrites', [{ a: { x: 1 } }, { a: null }]],
      ['primitive replaced by object', [{ a: 1 }, { a: { x: 1 } }]],
      ['object replaced by primitive', [{ a: { x: 1 } }, { a: 1 }]],
      ['array replaced by object', [{ a: [1] }, { a: { x: 1 } }]],
      ['object replaced by array', [{ a: { x: 1 } }, { a: [1] }]],
      ['three sources', [{ a: 1 }, { b: { c: 1 } }, { b: { d: 2 }, a: 3 }]],
      ['null and undefined sources are skipped', [{ a: 1 }, null, undefined, { b: 2 }]]
    ];

    it.each(cases)('%s', (_name, args) => {
      expect(merge({}, ...cloneDeep(args))).toEqual(_.merge({}, ...cloneDeep(args)));
    });

    it('copies plain nested sources instead of sharing them', () => {
      const src = { a: { b: [1] } };
      const out = merge({}, src);

      expect(out.a).not.toBe(src.a);
      expect(out.a.b).not.toBe(src.a.b);
    });

    it('takes Date, File and functions by reference', () => {
      const out = merge({}, { d: date, b: blob, f: fn });

      expect(out.d).toBe(date);
      expect(out.b).toBe(blob);
      expect(out.f).toBe(fn);
    });

    it('does not mutate sources and returns the target', () => {
      const target = { a: 1 };
      const src = { b: { c: 1 } };

      expect(merge(target, src)).toBe(target);
      expect(src).toEqual({ b: { c: 1 } });
    });

    it('ignores an own __proto__ key from parsed JSON', () => {
      merge({}, JSON.parse('{"__proto__": {"polluted": 1}}'));
      expect(({} as any).polluted).toBeUndefined();
    });
  });

  describe('mergeWith (array-overwrite customizer, as the call sites use it)', () => {
    it('overwrites arrays wholesale and merges objects', () => {
      const a = { l: ['a', 'b', 'c'], o: { x: 1, t: [1, 2] } };
      const b = { l: ['z'], o: { y: 2, t: [9] } };

      expect(mergeWith({}, cloneDeep(a), cloneDeep(b), arrayWins)).toEqual(
        _.mergeWith({}, cloneDeep(a), cloneDeep(b), arrayWins)
      );
      expect(mergeWith({}, a, b, arrayWins).l).toEqual(['z']);
    });

    it('assigns the customizer result by reference, like lodash', () => {
      const src = { l: [1] };

      expect(mergeWith({}, src, arrayWins).l).toBe(src.l);
      expect(_.mergeWith({}, src, arrayWins).l).toBe(src.l);
    });

    it('lets a shorter or empty array replace a longer one', () => {
      expect(mergeWith({}, { l: [1, 2] }, { l: [] }, arrayWins)).toEqual({ l: [] });
    });

    it('passes objValue, srcValue and key to the customizer', () => {
      const seen: any[] = [];

      mergeWith({ a: 1 }, { a: 2 }, (o: any, s: any, k: string) => {
        seen.push([o, s, k]);

        return undefined;
      });
      expect(seen).toEqual([[1, 2, 'a']]);
    });
  });
});

describe('utils/object safety', () => {
  it('merge / mergeWith never write through an inherited `constructor` (prototype pollution)', () => {
    const payload = () => JSON.parse('{"constructor":{"prototype":{"efiPolluted":"yes"}}}');

    merge({}, payload());
    mergeWith({}, payload(), () => undefined);

    expect(({} as any).efiPolluted).toBeUndefined();
    expect((Object.prototype as any).efiPolluted).toBeUndefined();
  });

  it('merge does not mutate a function found at the target key, like lodash', () => {
    const fn = () => 1;
    const target: any = { handler: fn };

    merge(target, { handler: { a: 1 } });

    expect((fn as any).a).toBeUndefined();
    expect(target.handler).toEqual(_.merge({ handler: () => 1 }, { handler: { a: 1 } }).handler);
  });

  it('set returns a primitive root unchanged instead of throwing', () => {
    expect(set('abc' as any, 'a.b', 1)).toBe('abc');
    expect(set(5 as any, 'a', 1)).toBe(5);
    expect(set(null as any, 'a', 1)).toBe(null);
  });
});

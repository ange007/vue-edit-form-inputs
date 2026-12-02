// @vitest-environment jsdom
//
// efi-input-small-contract-bugs stage 4: the language set a value must match to be
// recognised as multilang, and the default UI adapter name, must agree with what the
// consumers actually emit.
//
//   * `{ ru, uk }` (and `{ en, ua }`) values are language maps, not plain objects.
//     A host language selector offers
//     en / uk / ru / ua, so `POSSIBLE_LANGS` must cover all of them — before the fix
//     a `{ ru, uk }` value reached a plain field unresolved and `JSON.stringify`ed.
//   * The default UI adapter name is one string, `'bootstrap-vue'`, on both public
//     surfaces: `src/install.ts` (defaultInstallOptions.uiAdapter) and the
//     useEditFormInputs composable (defaultOptions.ui.adapter). 'bootstrap-vue' is an alias of
//     bootstrap-vue-next, which createUIAdapter resolves at runtime.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import { getInputData, isMultiLangValueObject } from '../../../../src/utils/form/inputValue';
import { defaultInstallOptions, DEFAULT_UI_ADAPTER, SUPPORTED_UI_ADAPTERS } from '../../../../src/install';

const CANONICAL_DEFAULT_ADAPTER = 'native';

function makeInput(key: string, defaultValue?: any) {
  return {
    schema: {},
    getKey: () => key,
    getValue: defaultValue !== undefined ? () => defaultValue : undefined
  };
}

function ctx(data: Record<string, any>, currentLang: string) {
  return {
    isMultiLangMode: false,
    currentLang,
    getInputValue: (k: string) => data[k]
  };
}

// The composable's default is module-private (not exported), so read it from source —
// the same approach flatten-default-docs.spec.ts uses for cross-surface consistency.
// A missing/renamed `adapter:` line in the `ui:` block fails loudly instead of passing.
function composableDefaultAdapter(): string {
  const file = resolve(__dirname, '../../../../src/composables/useEditFormInputs.ts');
  const src = readFileSync(file, 'utf8');

  const uiBlock = src.slice(src.indexOf('ui: {'));
  const m = uiBlock.match(/adapter:\s*'([^']+)'/);

  if (!m) {
    throw new Error(`could not read ui.adapter from ${file}`);
  }

  return m[1];
}

describe('{ru, uk} multilang value extraction (getInputData)', () => {
  const ruUk = { ru: 'заголовок', uk: 'заголовок укр' };

  it('resolves the current language for a {ru, uk} value (currentLang=ru)', () => {
    expect(getInputData(makeInput('title'), 0, ctx({ title: ruUk }, 'ru'))).toBe('заголовок');
  });

  it('resolves the current language for a {ru, uk} value (currentLang=uk)', () => {
    expect(getInputData(makeInput('title'), 0, ctx({ title: ruUk }, 'uk'))).toBe('заголовок укр');
  });

  it('falls back to the first language slot when the current one is missing', () => {
    expect(getInputData(makeInput('title'), 0, ctx({ title: { ru: 'только-ru' } }, 'en'))).toBe('только-ru');
  });

  it('still resolves {en, ua} values (consumer languageName emits `ua`)', () => {
    expect(getInputData(makeInput('title'), 0, ctx({ title: { en: 'Hello', ua: 'Привіт' } }, 'ua'))).toBe('Привіт');
  });

  it('recognises a {ru, uk} value even though schema.multiLang is off', () => {
    const input = makeInput('title');

    input.schema = { multiLang: false };
    expect(getInputData(input, 0, ctx({ title: ruUk }, 'ru'))).toBe('заголовок');
  });

  it('leaves a plain (non-language) object untouched', () => {
    const obj = { foo: 1, bar: 2 };

    expect(getInputData(makeInput('title'), 0, ctx({ title: obj }, 'ru'))).toBe(obj);
  });
});

describe('whole-map detection (isMultiLangValueObject)', () => {
  it('treats a {ru, uk} payload under multiLang as a full map replacement', () => {
    expect(isMultiLangValueObject({ ru: 'а', uk: 'б' }, true)).toBe(true);
  });

  it('keeps recognising {en, uk} payloads', () => {
    expect(isMultiLangValueObject({ en: 'a', uk: 'b' }, true)).toBe(true);
  });

  it('still ignores DOM event shapes and non-language objects', () => {
    expect(isMultiLangValueObject({ target: {} }, true)).toBe(false);
    expect(isMultiLangValueObject({ detail: 1 }, true)).toBe(false);
    expect(isMultiLangValueObject({ foo: 1 }, true)).toBe(false);
  });
});

describe('default UI adapter name consistency (install.ts / useEditFormInputs.ts)', () => {
  it('names the canonical default in install.ts', () => {
    expect(DEFAULT_UI_ADAPTER).toBe(CANONICAL_DEFAULT_ADAPTER);
  });

  it('uses that constant as defaultInstallOptions.uiAdapter', () => {
    expect(defaultInstallOptions.uiAdapter).toBe(DEFAULT_UI_ADAPTER);
  });

  it('keeps defaultInstallOptions.uiAdapter on the composable default (useEditFormInputs)', () => {
    expect(composableDefaultAdapter()).toBe(defaultInstallOptions.uiAdapter);
  });

  it('keeps the default inside SUPPORTED_UI_ADAPTERS', () => {
    expect(SUPPORTED_UI_ADAPTERS as readonly string[]).toContain(defaultInstallOptions.uiAdapter);
  });
});

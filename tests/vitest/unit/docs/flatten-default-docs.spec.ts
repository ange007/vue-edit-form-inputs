// @vitest-environment jsdom
//
// efi-api-options-shadowed-and-untyped — stage 4: the flatten-mode *documentation* must agree with
// the code. On the base branch docs/FLATTEN_MODE.md called "Structured Mode (default)", so this
// spec FAILS before the doc change and PASSES after it (operator's note, 2026-10-26).
//
// The spec reads README.md and docs/FLATTEN_MODE.md, works out which mode each one names as the
// default, and asserts it is the mode the CODE actually uses. The code default is taken from two
// surfaces, never hard-coded:
//   * `defaultInstallOptions.defaults.isFlatten` from src/install.ts — the install-level default,
//     the value the docs refer to;
//   * the component's runtime-resolved `vm.componentOptions.isFlatten` — the resolved-props path
//     (EditFormInputs + useResolvedProps), mirroring
//     tests/vitest/integration/vue3/EditFormInputs.componentOptions.spec.ts.
//
// It also asserts README.md documents the deprecated legacy event aliases (`update:data`, `input`)
// that the component still emits alongside `update:modelValue`.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { shallowMount } from '@vue/test-utils';
import { describe, it, expect, beforeAll } from 'vitest';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';
import { defaultInstallOptions } from '../../../../src/install';
import { SchemaBuilder } from '../../../../src/builders/SchemaBuilder';
import { EditFormInputsBuilder } from '../../../../src/builders/EditFormInputsBuilder';

// The mode a doc calls the default, read ONLY from the working-mode headings. A mode "is the
// default" when its heading carries a "(default)" tag, e.g.
//   "### Flatten mode (default)"                       (README.md)
//   "### 1. Flatten Mode with prefixes (default)"      (docs/FLATTEN_MODE.md)
// Anchoring on the "(default)" tag (word-anchored, heading-line only) keeps it from matching
// prose such as "Enable with `:is-flatten=\"false`"" or the opt-in "Structured Mode" heading.
// One of: 'flatten' | 'structured' | 'ambiguous' | 'none'
function whichModeIsDefault(markdown: string): 'flatten' | 'structured' | 'ambiguous' | 'none' {
  const flattenHit = /(^|\n)###\s+(?:\d+\.\s+)?[Ff]latten\b[^\n]*\(\s*default\b/i.test(markdown);
  const structuredHit = /(^|\n)###\s+(?:\d+\.\s+)?[Ss]tructured\b[^\n]*\(\s*default\b/i.test(markdown);

  if (flattenHit && structuredHit) return 'ambiguous';
  if (flattenHit) return 'flatten';
  if (structuredHit) return 'structured';
  return 'none';
}

// A doc can drop the "(default)" tag and still contradict itself in prose, e.g.
// "the default is Structured Mode" or "Structured (default)". Catch the other direction too, so the
// 'none' answer is not a green light for a doc that asserts the wrong default in running text.
// Anchored to a mode word, so an unrelated "default" in prose does not trip it.
function proseClaimsStructuredDefault(markdown: string): boolean {
  return (
    /(^|[^.\n])\bStructured\b[^\n]{0,80}\(\s*default\s*\)/i.test(markdown) ||
    /(^|[^.\n])\bdefault\b[^\n]{0,80}\bStructured\b/i.test(markdown)
  );
}

// The component's resolved default for isFlatten: mount it with no is-flatten / options override
// and read the single published `componentOptions` (the same object the template's `:options`
// binding uses). This is the "resolved props" side of the consistency check.
async function resolvedComponentOptionsIsFlatten(): Promise<boolean> {
  const wrapper = shallowMount(EditFormInputs as any, {
    props: {
      schema: [{ type: 'text', key: 'a', label: 'A' }]
    },
    global: {
      stubs: {
        Section: true,
        List: true,
        MultiLangSection: true,
        SwitchSection: true,
        Columns: true,
        Tabs: true,
        CompactList: true,
        TextInput: true
      }
    }
  });
  await wrapper.vm.$nextTick();

  const vm: any = wrapper.vm;
  const value = vm.componentOptions?.isFlatten;
  wrapper.unmount();
  return value;
}

describe('flatten mode docs match the code (stage 4)', () => {
  // This spec lives at <repoRoot>/tests/vitest/unit/docs, so the repo root is four levels up.
  const repoRoot = resolve(__dirname, '../../../../');
  const readmePath = resolve(repoRoot, 'README.md');
  const flattenModePath = resolve(repoRoot, 'docs/FLATTEN_MODE.md');

  // The mode the CODE uses by default. Both surfaces must be a boolean; the install-level default
  // is the reference the docs are checked against (the two are asserted equal in their own case).
  let installDefault: boolean;
  let componentDefault: boolean;
  let readme: string;
  let flattenModeDoc: string;

  beforeAll(async () => {
    readme = readFileSync(readmePath, 'utf8');
    flattenModeDoc = readFileSync(flattenModePath, 'utf8');
    installDefault = defaultInstallOptions.defaults.isFlatten;
    componentDefault = await resolvedComponentOptionsIsFlatten();
  });

  it('the code default is a single, consistent boolean across options and resolved props', () => {
    // install-level default (options) ...
    expect(typeof installDefault).toBe('boolean');
    // ... and the component's runtime-resolved `componentOptions.isFlatten` (resolved props).
    expect(typeof componentDefault).toBe('boolean');
    expect(componentDefault).toBe(installDefault);
  });

  it('README.md names the same mode as default that the code uses', () => {
    const docDefault = whichModeIsDefault(readme);
    expect(docDefault).not.toBe('none');
    expect(docDefault).not.toBe('ambiguous');

    const expected = installDefault ? 'flatten' : 'structured';
    expect(docDefault).toBe(expected);
  });

  it('docs/FLATTEN_MODE.md names the same mode as default that the code uses', () => {
    const docDefault = whichModeIsDefault(flattenModeDoc);
    expect(docDefault).not.toBe('none');
    expect(docDefault).not.toBe('ambiguous');

    const expected = installDefault ? 'flatten' : 'structured';
    expect(docDefault).toBe(expected);
  });

  it('README.md says the schema builders keep their own (Structured) default, and they do', () => {
    // README.md now names the builders' default explicitly, so the claim is checked against the code
    // rather than left to the reader: both builders default to Structured (`false`), and the
    // opt-in flatten factory is the one that flips it.
    expect(readme).toMatch(/[Ss]chema builders keep their own/);
    expect(SchemaBuilder.create().getFlatten()).toBe(false);
    expect(EditFormInputsBuilder.create().getFlatten()).toBe(false);
    expect(SchemaBuilder.createFlattened().getFlatten()).toBe(true);

    // "and they do": the documented default is not only the option object — the builder must
    // forward it to the inputs it builds, so the default is observable without private access.
    // `getFlatten()` is the accessor; `setOptions` is how a consumer hands a builder new options
    // after construction (SchemaBuilder does exactly that at line 329 for its own child builder).
    const reconfigured = EditFormInputsBuilder.create().setOptions({ isFlatten: true });

    expect(reconfigured.getFlatten()).toBe(true);
    expect(SchemaBuilder.create().setFlatten(true).getFlatten()).toBe(true);
    expect(SchemaBuilder.create().setFlatten(false).getFlatten()).toBe(false);
  });

  it('docs/FLATTEN_MODE.md has no "Structured ... (default)" heading', () => {
    // Item 2 of the improvements: whichModeIsDefault() reads only the "(default)" tag, so a
    // heading that carries it while contradicting the code must be caught at the heading level,
    // not only in prose. The check is unconditional — a branch that flips the code default to
    // Structured would legitimately tag the Structured heading, and this spec is then the place
    // to reconsider it (the prose test below already follows the code's direction).
    const structuredHeading = /(?:^|\n)###\s+(?:\d+\.\s+)?[Ss]tructured\b[^\n]*\(\s*default\b/i;

    expect(structuredHeading.test(flattenModeDoc)).toBe(false);
  });

  it('docs/FLATTEN_MODE.md does not claim Structured as the default in prose', () => {
    // whichModeIsDefault() only reads the headings' "(default)" tag, so a doc could drop the tag and
    // still assert the wrong default in running text. The prose assertion is conditional on the
    // code's default being flatten — on a branch that flips it, the doc would have to say the
    // opposite and this check would guard that direction instead.
    const structuredIsDefault = installDefault === false;
    expect(proseClaimsStructuredDefault(flattenModeDoc)).toBe(structuredIsDefault);
  });

  it('README.md documents the deprecated legacy event aliases (update:data, input)', () => {
    expect(/deprecated/i.test(readme)).toBe(true);
    expect(readme).toMatch(/`update:data`/);
    expect(readme).toMatch(/`input`/);
    expect(readme).toMatch(/`update:modelValue`/);
  });
});

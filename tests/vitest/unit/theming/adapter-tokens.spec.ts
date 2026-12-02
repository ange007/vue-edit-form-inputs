// @vitest-environment jsdom
import { mount, flushPromises } from '@vue/test-utils';
import { describe, it, expect } from 'vitest';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';
import { compiledEfiCssNoComments } from '../../helpers/compiledStyles';
import { SRC, walk, styleBlocks } from './helpers';

const css = compiledEfiCssNoComments();

function blockOf(selector: string): Record<string, string> {
  const start = css.indexOf('\n' + selector + ' {');
  const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('\n}', start));
  const out: Record<string, string> = {};

  for (const m of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    out[m[1]] = m[2].trim();
  }

  return out;
}

describe('adapter token mapping', () => {
  it('the adapter classes declare host defaults only, never --efi-color-* (a host :root override would be shadowed)', () => {
    for (const sel of ['.efi-adapter-bootstrap3', '.efi-adapter-vuetify3']) {
      const names = Object.keys(blockOf(sel));

      expect(names.length, sel).toBeGreaterThan(25);
      expect(
        names.filter(n => !n.startsWith('--efi-host-color-')),
        sel
      ).toEqual([]);
    }
  });

  it('the Bootstrap adapter maps the tokens to Bootstrap 5.3 variables', () => {
    const t = blockOf('.efi-adapter-bootstrap3');

    expect(t['--efi-host-color-primary']).toBe('var(--bs-primary, #0d6efd)');
    expect(t['--efi-host-color-danger']).toContain('var(--bs-danger');
    expect(t['--efi-host-color-border']).toContain('var(--bs-border-color');
    expect(t['--efi-host-color-text']).toContain('var(--bs-body-color');
    expect(t['--efi-host-color-surface']).toContain('var(--bs-body-bg');
  });

  it('the Vuetify adapter maps the tokens to Vuetify theme variables', () => {
    const t = blockOf('.efi-adapter-vuetify3');

    expect(t['--efi-host-color-primary']).toContain('rgb(var(--v-theme-primary');
    expect(t['--efi-host-color-danger']).toContain('var(--v-theme-error');
    expect(t['--efi-host-color-surface']).toContain('var(--v-theme-surface');
    expect(t['--efi-host-color-text']).toContain('var(--v-theme-on-surface');
  });

  it('only maps tokens that exist in the dark palette or the token table', () => {
    const known = new Set(Array.from(css.matchAll(/(--efi-[\w-]+)\s*:/g), m => m[1]));

    for (const name of Object.keys(blockOf('.efi-adapter-bootstrap3'))) {
      expect(known.has(name.replace('--efi-host-', '--efi-')), name).toBe(true);
    }
  });

  it('a host --efi-color-* wins: every read of a mapped token falls back to its host default, then the literal', () => {
    const mapped = Object.keys(blockOf('.efi-adapter-bootstrap3')).map(n => n.replace('--efi-host-', '--efi-'));
    const compiled = css.replace(/\.efi-adapter-(bootstrap3|vuetify3) \{[^}]*\}/g, '');
    let reads = 0;

    for (const m of compiled.matchAll(/var\((--efi-color-[\w-]+),\s*/g)) {
      if (mapped.includes(m[1])) {
        reads++;
        expect(compiled.slice(m.index!, m.index! + 120), m[1]).toContain(
          'var(' + m[1].replace('--efi-', '--efi-host-') + ','
        );
      }
    }

    expect(reads).toBeGreaterThan(50);
    expect(css).toContain('background-color: var(--efi-color-primary, var(--efi-host-color-primary, #0d6efd));');
  });

  it('component style blocks read mapped tokens through the same chain', () => {
    const mapped = Object.keys(blockOf('.efi-adapter-bootstrap3')).map(n => n.replace('--efi-host-', '--efi-'));
    const bare: string[] = [];

    for (const file of walk(SRC).filter(f => f.endsWith('.vue'))) {
      for (const block of styleBlocks(file)) {
        for (const m of block.matchAll(/var\((--efi-color-[\w-]+),\s*/g)) {
          const next = block.slice(m.index! + m[0].length, m.index! + m[0].length + 40);

          if (mapped.includes(m[1]) && !next.startsWith('var(' + m[1].replace('--efi-', '--efi-host-') + ',')) {
            bare.push(file.slice(SRC.length + 1) + ' ' + m[1]);
          }
        }
      }
    }

    expect(bare).toEqual([]);
  });

  it('the derived shades mix the host primary override first, so a :root override moves the hover too', () => {
    const t = blockOf('.efi-adapter-bootstrap3');

    expect(t['--efi-host-color-primary-hover']).toBe(
      'color-mix(in srgb, var(--efi-color-primary, var(--bs-primary, #0d6efd)) 85%, black)'
    );
  });

  it('the form root carries the adapter class of its shell, and none on the native one', async () => {
    const schema = [{ type: 'text', key: 'a', label: 'A' }];
    const root = async (uiAdapter?: string) => {
      const w = mount(EditFormInputs as any, {
        props: { schema, modelValue: {}, ...(uiAdapter ? { uiAdapter } : {}) }
      });

      await flushPromises();

      return w.classes();
    };

    expect(await root('bootstrap-vue3')).toContain('efi-adapter-bootstrap3');
    expect(await root('vuetify3')).toContain('efi-adapter-vuetify3');
    expect((await root()).some(c => c.startsWith('efi-adapter-'))).toBe(false);
  });
});

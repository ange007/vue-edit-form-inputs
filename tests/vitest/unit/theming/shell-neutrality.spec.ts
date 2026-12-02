import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { SRC, walk } from './helpers';
import { BOOTSTRAP_TOKENS } from './shell-fixture';

/**
 * GAP-7: the core (non-adapter) templates carry EFI's own `efi-*` classes, not a CSS framework's.
 * A Bootstrap utility class in a core template is a hidden dependency on Bootstrap's CSS.
 *
 * Out of scope: the adapter templates (components/**\/adapters/*, one per UI framework - their whole
 * point is the framework's classes) and TestForm.vue (the playground harness, not shipped).
 */
function coreTemplates(): string[] {
  return walk(path.join(SRC, 'components')).filter(
    f => f.endsWith('.vue') && !f.includes(`${path.sep}adapters${path.sep}`) && !f.endsWith('TestForm.vue')
  );
}

/** The class names a template writes: class="..." and the quoted strings of :class="..." */
function classNamesIn(file: string): { name: string; line: number }[] {
  const text = fs.readFileSync(file, 'utf8');
  const template = text.slice(0, text.indexOf('<script') > 0 ? text.indexOf('<script') : text.length);
  const out: { name: string; line: number }[] = [];

  template.split('\n').forEach((lineText, i) => {
    for (const m of lineText.matchAll(/(?<![:\w-])class="([^"]*)"/g)) {
      m[1]
        .split(/\s+/)
        .filter(Boolean)
        .forEach(name => out.push({ name, line: i + 1 }));
    }

    for (const m of lineText.matchAll(/:class="([^"]*)"/g)) {
      for (const s of m[1].matchAll(/'([^']*)'/g)) {
        s[1]
          .split(/\s+/)
          .filter(Boolean)
          .forEach(name => out.push({ name, line: i + 1 }));
      }
    }
  });

  return out;
}

describe('form shell neutrality (no Bootstrap classes in core templates)', () => {
  const files = coreTemplates();

  it('scans the core templates', () => {
    expect(files.length).toBeGreaterThan(30);
  });

  // `visually-hidden`/`sr-only` appear only as the Bootstrap twin map (a .ts file), never in a template.
  const forbidden = new Set(BOOTSTRAP_TOKENS);

  it('no core template writes a Bootstrap utility/component class', () => {
    const offenders: string[] = [];

    for (const file of files) {
      for (const { name, line } of classNamesIn(file)) {
        if (forbidden.has(name)) {
          offenders.push(`${path.relative(SRC, file)}:${line} ${name}`);
        }
      }
    }

    expect(offenders).toEqual([]);
  });

  it('on the native adapter the rendered form carries no Bootstrap shell class at all', async () => {
    const { mountShell, BOOTSTRAP_TOKENS: tokens } = await import('./shell-fixture');
    const wrapper = await mountShell('native');
    const known = new Set(tokens);
    const seen = new Set<string>();

    wrapper.element
      .querySelectorAll('*')
      .forEach((el: Element) => el.classList.forEach(c => known.has(c) && seen.add(c)));

    // `form-control` etc. may still come from a field's own native adapter markup; the SHELL ones must not.
    for (const shellClass of [
      'form-label',
      'invalid-feedback',
      'd-block',
      'form-text',
      'text-muted',
      'spinner-border',
      'mb-2',
      'row'
    ]) {
      expect(seen.has(shellClass), shellClass).toBe(false);
    }

    expect(wrapper.element.querySelector('.efi-label')).not.toBeNull();
    expect(wrapper.element.querySelector('.efi-feedback')).not.toBeNull();
    expect(wrapper.element.querySelector('.efi-help')).not.toBeNull();
    wrapper.unmount();
  });
});

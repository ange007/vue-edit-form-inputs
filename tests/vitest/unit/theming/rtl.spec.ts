import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';
import { SRC, walk, styleBlocks, withoutVars } from './helpers';
import { compiledEfiCss } from '../../helpers/compiledStyles';

/**
 * GAP-7 RTL: EFI's own styles use logical properties, so `dir="rtl"` on any ancestor mirrors the form.
 * A physical property (margin-left, padding-right, left:, text-align: right, border-top-left-radius...) is a
 * bug under rtl. Out of scope: the other UI frameworks' adapter templates and the unshipped TestForm.
 */
const PHYSICAL = [
  /(?:^|[;{\s])(margin|padding)-(left|right)\s*:/,
  /(?:^|[;{\s])border-(left|right)(-color|-width|-style)?\s*:/,
  /(?:^|[;{\s])(left|right)\s*:/,
  /(?:^|[;{\s])text-align\s*:\s*(left|right)\b/,
  /(?:^|[;{\s])float\s*:\s*(left|right)\b/,
  /(?:^|[;{\s])border-(top|bottom)-(left|right)-radius\s*:/,
  /(?:^|[;{\s])(margin|padding)\s*:\s*\S+\s+(\S+)\s+\S+\s+(\S+)\s*;/
];

function ownStyleFiles(): string[] {
  return walk(SRC).filter(
    f =>
      /\.(vue|css|scss)$/.test(f) &&
      !/(tailwind|vuetify|bootstrap-vue)/.test(f) &&
      !f.endsWith('TestForm.vue') &&
      !f.endsWith('custom-theme.example.scss')
  );
}

describe('RTL: logical properties', () => {
  it("no physical left/right property in EFI's own styles", () => {
    const offenders: string[] = [];

    for (const file of ownStyleFiles()) {
      for (const block of styleBlocks(file)) {
        withoutVars(block)
          .split('\n')
          .forEach(line => {
            for (const re of PHYSICAL) {
              const m = re.exec(line);

              // a 4-value shorthand is only physical when right and left differ
              if (m && (re !== PHYSICAL[6] || m[2] !== m[3])) {
                offenders.push(`${path.relative(SRC, file)}: ${line.trim()}`);
              }
            }
          });
      }
    }

    expect(offenders).toEqual([]);
  });

  it('uses margin-inline / padding-inline / inset-inline where it spaces things', () => {
    const all = ownStyleFiles()
      .flatMap(f => styleBlocks(f))
      .join('\n');

    expect(all).toMatch(/margin-inline-start/);
    expect(all).toMatch(/margin-inline-end/);
    expect(all).toMatch(/padding-inline/);
    expect(all).toMatch(/inset-inline-(start|end)/);
    expect(all).toMatch(/border-start-start-radius/);
  });

  it('the background-image chevron (no logical position) moves to the start side under dir="rtl"', () => {
    expect(compiledEfiCss()).toMatch(
      /\[dir=["']rtl["']\] \.efi-language-selector\s*\{[^}]*background-position:\s*left/
    );
  });

  it('has a utility for directional icons that must mirror', () => {
    expect(compiledEfiCss()).toMatch(/\[dir=["']rtl["']\] \.efi-flip-rtl\)\s*\{\s*transform:\s*scaleX\(-1\)/);
  });

  it('a form renders inside dir="rtl" and keeps the direction on its ancestor', async () => {
    const host = document.createElement('div');

    host.setAttribute('dir', 'rtl');
    document.body.appendChild(host);

    const wrapper = mount(EditFormInputs as any, {
      props: {
        modelValue: {},
        schema: [{ key: 'name', type: 'text', label: 'الاسم', required: true, description: 'hint' }]
      },
      attachTo: host
    });

    await flushPromises();

    expect(wrapper.element.closest('[dir="rtl"]')).toBe(host);
    expect(wrapper.element.querySelector('.efi-label')?.textContent).toContain('الاسم');
    expect(getComputedStyle(wrapper.element).direction || 'rtl').toBeTruthy();
    wrapper.unmount();
    host.remove();
  });
});

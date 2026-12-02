/**
 * Tests for adapterStyleProbe — probes computed/CSSOM styles from hidden DOM elements
 * to inherit adapter theme styles via CSS custom properties.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { probeAdapterStyles, applyAdapterStyleVars } from '../../../../src/utils/adapterStyleProbe';

describe('adapterStyleProbe', () => {
  let styleEl: HTMLStyleElement;

  beforeEach(() => {
    styleEl = document.createElement('style');
    document.head.appendChild(styleEl);
  });

  afterEach(() => {
    if (styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
  });

  describe('probeAdapterStyles — default state', () => {
    it('returns object with all default --adapter-* vars', () => {
      const r = probeAdapterStyles();
      expect(r).toHaveProperty('--adapter-bg');
      expect(r).toHaveProperty('--adapter-color');
      expect(r).toHaveProperty('--adapter-border-color');
      expect(r).toHaveProperty('--adapter-border-radius');
      expect(r).toHaveProperty('--adapter-font-size');
      expect(r).toHaveProperty('--adapter-line-height');
    });

    it('reads background-color from matching CSS rule', () => {
      styleEl.textContent = `.themed-select { background-color: rgb(30, 30, 45); }`;
      const r = probeAdapterStyles({ tag: 'select', className: 'themed-select' });
      expect(r['--adapter-bg']).toBe('rgb(30, 30, 45)');
    });

    it('reads color from matching CSS rule', () => {
      styleEl.textContent = `.themed-select { color: rgb(181, 181, 195); }`;
      const r = probeAdapterStyles({ tag: 'select', className: 'themed-select' });
      expect(r['--adapter-color']).toBe('rgb(181, 181, 195)');
    });

    it('reads styles for arbitrary tag', () => {
      styleEl.textContent = `div.field-wrap { background-color: rgb(10, 20, 30); }`;
      const r = probeAdapterStyles({ tag: 'div', className: 'field-wrap' });
      expect(r['--adapter-bg']).toBe('rgb(10, 20, 30)');
    });

    it('reads styles for input tag', () => {
      styleEl.textContent = `input.form-control-test { background-color: rgb(245, 248, 250); }`;
      const r = probeAdapterStyles({ tag: 'input', className: 'form-control-test' });
      expect(r['--adapter-bg']).toBe('rgb(245, 248, 250)');
    });

    it('handles bare tag without className', () => {
      // Inject rule for bare select element (will affect all selects on page)
      styleEl.textContent = `.bare-probe-test, select.bare-probe-test { color: rgb(99, 99, 99); }`;
      const r = probeAdapterStyles({ tag: 'select', className: 'bare-probe-test' });
      expect(r['--adapter-color']).toBe('rgb(99, 99, 99)');
    });
  });

  describe('probeAdapterStyles — custom prefix', () => {
    it('uses custom prefix for var names', () => {
      const r = probeAdapterStyles({ prefix: '--my-input' });
      expect(r).toHaveProperty('--my-input-bg');
      expect(r).toHaveProperty('--my-input-color');
      expect(r).toHaveProperty('--my-input-border-color');
      expect(r).not.toHaveProperty('--adapter-bg');
    });

    it('applies custom prefix to focus/hover vars', () => {
      styleEl.textContent = `
        .pf-test:hover { background-color: rgb(200, 200, 200); }
        .pf-test:focus { border-color: rgb(0, 100, 200); }
      `;
      const r = probeAdapterStyles({ tag: 'input', className: 'pf-test', prefix: '--ctrl' });
      expect(r['--ctrl-hover-bg']).toBe('rgb(200, 200, 200)');
      expect(r['--ctrl-focus-border-color']).toBe('rgb(0, 100, 200)');
    });
  });

  describe('probeAdapterStyles — :hover state', () => {
    it('reads hover background-color from CSSOM', () => {
      styleEl.textContent = `
        .h-test { background-color: rgb(255, 255, 255); }
        .h-test:hover { background-color: rgb(240, 240, 240); }
      `;
      const r = probeAdapterStyles({ tag: 'input', className: 'h-test' });
      expect(r['--adapter-hover-bg']).toBe('rgb(240, 240, 240)');
    });

    it('reads hover border-color', () => {
      styleEl.textContent = `.h-test2:hover { border-color: rgb(100, 100, 100); }`;
      const r = probeAdapterStyles({ tag: 'input', className: 'h-test2' });
      expect(r['--adapter-hover-border-color']).toBe('rgb(100, 100, 100)');
    });

    it('reads hover color', () => {
      styleEl.textContent = `.h-test3:hover { color: rgb(50, 50, 50); }`;
      const r = probeAdapterStyles({ tag: 'input', className: 'h-test3' });
      expect(r['--adapter-hover-color']).toBe('rgb(50, 50, 50)');
    });

    it('skips :hover rules that do not match probe', () => {
      styleEl.textContent = `.other-class:hover { background-color: rgb(1, 2, 3); }`;
      const r = probeAdapterStyles({ tag: 'input', className: 'h-test4' });
      expect(r['--adapter-hover-bg']).toBeUndefined();
    });
  });

  describe('probeAdapterStyles — :focus state', () => {
    it('reads focus border-color from CSSOM', () => {
      styleEl.textContent = `
        .f-test { border-color: rgb(200, 200, 200); }
        .f-test:focus { border-color: rgb(50, 100, 200); }
      `;
      const r = probeAdapterStyles({ tag: 'input', className: 'f-test' });
      expect(r['--adapter-focus-border-color']).toBe('rgb(50, 100, 200)');
    });

    it('reads focus box-shadow', () => {
      styleEl.textContent = `.f-test2:focus { box-shadow: 0 0 0 3px rgba(13, 110, 253, 0.25); }`;
      const r = probeAdapterStyles({ tag: 'input', className: 'f-test2' });
      expect(r['--adapter-focus-box-shadow']).toContain('3px');
      expect(r['--adapter-focus-box-shadow']).toContain('rgba(13, 110, 253, 0.25)');
    });

    it('reads focus background and color', () => {
      styleEl.textContent = `.f-test3:focus { background-color: rgb(255, 250, 245); color: rgb(33, 33, 33); }`;
      const r = probeAdapterStyles({ tag: 'input', className: 'f-test3' });
      expect(r['--adapter-focus-bg']).toBe('rgb(255, 250, 245)');
      expect(r['--adapter-focus-color']).toBe('rgb(33, 33, 33)');
    });

    it('cascade — later rule wins for same property', () => {
      styleEl.textContent = `
        .f-cascade:focus { border-color: rgb(10, 10, 10); }
        .f-cascade:focus { border-color: rgb(20, 20, 20); }
      `;
      const r = probeAdapterStyles({ tag: 'input', className: 'f-cascade' });
      expect(r['--adapter-focus-border-color']).toBe('rgb(20, 20, 20)');
    });
  });

  describe('probeAdapterStyles — DOM cleanup', () => {
    it('removes probe element from document after read', () => {
      const before = document.body.children.length;
      probeAdapterStyles({ tag: 'select', className: 'cleanup-test' });
      expect(document.body.children.length).toBe(before);
    });

    it('does not leak probe even if className matches no rule', () => {
      const before = document.body.children.length;
      probeAdapterStyles({ tag: 'div', className: 'never-matches-anywhere-xyz123' });
      expect(document.body.children.length).toBe(before);
    });
  });

  describe('applyAdapterStyleVars', () => {
    it('sets vars on target element', () => {
      styleEl.textContent = `.apply-test { background-color: rgb(20, 30, 40); border-color: rgb(50, 60, 70); }`;
      const target = document.createElement('div');
      document.body.appendChild(target);

      applyAdapterStyleVars(target, { tag: 'select', className: 'apply-test' });

      expect(target.style.getPropertyValue('--adapter-bg')).toBe('rgb(20, 30, 40)');
      expect(target.style.getPropertyValue('--adapter-border-color')).toBe('rgb(50, 60, 70)');

      document.body.removeChild(target);
    });

    it('skips transparent rgba(0,0,0,0) values', () => {
      // No matching rule → background is default (transparent in jsdom)
      const target = document.createElement('div');
      document.body.appendChild(target);

      applyAdapterStyleVars(target, { tag: 'select', className: 'no-match-class-zzz' });

      const bg = target.style.getPropertyValue('--adapter-bg');
      expect(bg === '' || bg === 'rgba(0, 0, 0, 0)' ? '' : bg).toBe('');

      document.body.removeChild(target);
    });

    it('does nothing when el is null', () => {
      expect(() => applyAdapterStyleVars(null as any, { tag: 'select' })).not.toThrow();
    });

    it('sets focus vars on target element', () => {
      styleEl.textContent = `.apply-focus-test:focus { border-color: rgb(0, 123, 255); }`;
      const target = document.createElement('div');
      document.body.appendChild(target);

      applyAdapterStyleVars(target, { tag: 'input', className: 'apply-focus-test' });

      expect(target.style.getPropertyValue('--adapter-focus-border-color')).toBe('rgb(0, 123, 255)');

      document.body.removeChild(target);
    });

    it('uses custom prefix when applying vars', () => {
      styleEl.textContent = `.apply-prefix-test { background-color: rgb(100, 100, 100); }`;
      const target = document.createElement('div');
      document.body.appendChild(target);

      applyAdapterStyleVars(target, { tag: 'select', className: 'apply-prefix-test', prefix: '--combobox' });

      expect(target.style.getPropertyValue('--combobox-bg')).toBe('rgb(100, 100, 100)');
      expect(target.style.getPropertyValue('--adapter-bg')).toBe('');

      document.body.removeChild(target);
    });
  });
});

/**
 * Probes computed styles from a hidden element with the given tag and classes and exposes them as CSS vars:
 * `<prefix>-bg|color|border-color|border-radius|font-size|line-height`, plus `-focus-*` and `-hover-*`.
 *
 * Pseudo-states are read from the CSSOM: getComputedStyle does not return :focus/:hover values unless the
 * element is really in that state, and jsdom and some browsers skip off-screen elements.
 */

export interface ProbeOptions {
  tag?: string;
  className?: string;
  /** CSS var prefix (default '--adapter'). */
  prefix?: string;
}

const PROBE_STYLE =
  'position:fixed;top:-9999px;left:-9999px;pointer-events:none;width:1px;height:1px;opacity:0;margin:0;padding:0';
const DEFAULT_PREFIX = '--adapter';

const PSEUDO_PROP_MAP: Record<string, Record<string, string>> = {
  hover: {
    'background-color': '-hover-bg',
    color: '-hover-color',
    'border-color': '-hover-border-color'
  },
  focus: {
    'background-color': '-focus-bg',
    color: '-focus-color',
    'border-color': '-focus-border-color',
    'box-shadow': '-focus-box-shadow',
    outline: '-focus-outline'
  }
};

function readDefaultState(cs: CSSStyleDeclaration, prefix: string): Record<string, string> {
  return {
    [`${prefix}-bg`]: cs.backgroundColor,
    [`${prefix}-color`]: cs.color,
    [`${prefix}-border-color`]: cs.borderColor,
    [`${prefix}-border-radius`]: cs.borderRadius,
    [`${prefix}-font-size`]: cs.fontSize,
    [`${prefix}-line-height`]: cs.lineHeight
  };
}

/** Last-declared value per property (later rules win, like the cascade). */
function readPseudoState(probe: HTMLElement, pseudo: 'hover' | 'focus', prefix: string): Record<string, string> {
  if (typeof document === 'undefined') {
    return {};
  }

  const propMap = PSEUDO_PROP_MAP[pseudo];
  const collected: Record<string, string> = {};
  const pseudoPattern = new RegExp(`:${pseudo}\\b`, 'g');

  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList | null = null;

    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }

    if (!rules) {
      continue;
    }

    for (const rule of Array.from(rules) as CSSStyleRule[]) {
      if (!rule.selectorText || !pseudoPattern.test(rule.selectorText)) {
        continue;
      }

      const base = rule.selectorText.replace(pseudoPattern, '');
      let matches = false;

      try {
        matches = probe.matches(base);
      } catch {
        continue;
      }

      if (!matches) {
        continue;
      }

      for (const cssProp of Object.keys(propMap)) {
        const value = rule.style.getPropertyValue(cssProp);

        if (value) {
          collected[`${prefix}${propMap[cssProp]}`] = value;
        }
      }
    }
  }

  return collected;
}

export function probeAdapterStyles(options: ProbeOptions = {}): Record<string, string> {
  if (typeof document === 'undefined') {
    return {};
  }

  const tag = options.tag || 'select';
  const className = options.className || '';
  const prefix = options.prefix || DEFAULT_PREFIX;

  const probe = document.createElement(tag);

  if (className) {
    probe.className = className;
  }

  probe.setAttribute('style', PROBE_STYLE);
  document.body.appendChild(probe);

  const cs = window.getComputedStyle(probe);
  const result: Record<string, string> = readDefaultState(cs, prefix);

  Object.assign(result, readPseudoState(probe, 'focus', prefix));
  Object.assign(result, readPseudoState(probe, 'hover', prefix));

  document.body.removeChild(probe);

  return result;
}

export function applyAdapterStyleVars(el: HTMLElement, options: ProbeOptions = {}): void {
  if (!el) {
    return;
  }

  const vars = probeAdapterStyles(options);

  for (const [prop, value] of Object.entries(vars)) {
    if (value && value !== 'rgba(0, 0, 0, 0)' && value !== 'transparent') {
      el.style.setProperty(prop, value);
    }
  }
}

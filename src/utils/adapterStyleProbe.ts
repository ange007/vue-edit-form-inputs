/**
 * Probes computed styles from a hidden DOM element with given tag and CSS classes.
 * Inherits default + :hover + :focus state styles from any adapter/theme.
 *
 * Usage:
 *   applyAdapterStyleVars(this.$el, { tag: 'select', className: 'form-control custom-select' });
 *   applyAdapterStyleVars(this.$el, { tag: 'input', className: 'form-control' });
 *   applyAdapterStyleVars(this.$el, { tag: 'div', className: 'v-field__input' });
 *
 * Vars set (default state — via getComputedStyle):
 *   <prefix>-bg, <prefix>-color, <prefix>-border-color,
 *   <prefix>-border-radius, <prefix>-font-size, <prefix>-line-height
 *
 * Vars set (focus state — via CSSOM parsing of :focus rules):
 *   <prefix>-focus-border-color, <prefix>-focus-bg, <prefix>-focus-color,
 *   <prefix>-focus-box-shadow, <prefix>-focus-outline
 *
 * Vars set (hover state — via CSSOM parsing of :hover rules):
 *   <prefix>-hover-border-color, <prefix>-hover-bg, <prefix>-hover-color
 *
 * Why CSSOM for pseudo-states: getComputedStyle does not return :focus/:hover values
 * unless the element is genuinely in that state, and even then jsdom and some browsers
 * don't compute pseudo-class styles for off-screen elements.
 */

export interface ProbeOptions {
  tag?: string;
  className?: string;
  /** CSS var prefix (default '--adapter'). */
  prefix?: string;
}

const PROBE_STYLE = 'position:fixed;top:-9999px;left:-9999px;pointer-events:none;width:1px;height:1px;opacity:0;margin:0;padding:0';
const DEFAULT_PREFIX = '--adapter';

const PSEUDO_PROP_MAP: Record<string, Record<string, string>> = {
  hover: {
    'background-color': '-hover-bg',
    'color': '-hover-color',
    'border-color': '-hover-border-color'
  },
  focus: {
    'background-color': '-focus-bg',
    'color': '-focus-color',
    'border-color': '-focus-border-color',
    'box-shadow': '-focus-box-shadow',
    'outline': '-focus-outline'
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

/**
 * Parse CSSOM for rules matching probe with a given pseudo-class.
 * Returns the LAST-declared value (mimics CSS cascade — later rules win).
 */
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

      // Strip pseudo for matching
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

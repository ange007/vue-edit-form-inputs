/**
 * The data without the fields hidden by their `visible` condition, judged by the same `isVisible` the template's v-show
 * uses, so the payload matches what the user sees. `input` and `currentLanguage` always pass.
 */
export function omitHiddenInputs(
  data: Record<string, any> | null | undefined,
  inputs: any[],
  isVisible: (input: any) => boolean
): Record<string, any> {
  const out: Record<string, any> = {};

  for (const [key, val] of Object.entries(data || {})) {
    if (key === 'input' || key === 'currentLanguage') {
      out[key] = val;
      continue;
    }

    const input = inputs.find(i => i && i.getKey && i.getKey() === key);

    if (!input || isVisible(input)) {
      out[key] = val;
    }
  }

  return out;
}

/** Is `el` under a `.form-input-wrapper` hidden by its `visible` condition (v-show), below `stopAt`? */
export function hiddenWithin(el: Element | null, stopAt: Element | null): boolean {
  let node = el ? el.parentElement : null;

  while (node && node !== stopAt) {
    if (
      node.classList &&
      node.classList.contains('form-input-wrapper') &&
      (node as HTMLElement).style &&
      (node as HTMLElement).style.display === 'none'
    ) {
      return true;
    }

    node = node.parentElement;
  }

  return false;
}

/**
 * Focus the first field that shows an error, in document order, inside `root`.
 *
 * EditFormInputs renders an error as `<div class="invalid-feedback" id="<controlId>-error">`
 * next to the control whose id is `<controlId>` (nested forms inside structures render the
 * same markup, so one walk over the root covers them too). The control id is not always on a
 * focusable element (an adapter may put it on a wrapper), so the first focusable element inside
 * it, and then inside the field's wrapper, is the fallback. Elements under a hidden
 * (`display: none`, e.g. `v-show`) ancestor are skipped.
 *
 * Pure DOM, no Vue: SSR-safe (nothing runs at module load) and usable from the composable.
 */

const FOCUSABLE = [
  'input:not([type="hidden"])',
  'select',
  'textarea',
  'button',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
  'a[href]'
].join(',');

function isHidden(el: Element | null, root: Element): boolean {
  let node: Element | null = el;

  while (node && node !== root.parentElement) {
    const style = (node as HTMLElement).style;

    if (style && style.display === 'none') {
      return true;
    }

    node = node.parentElement;
  }

  return false;
}

function isFocusable(el: Element | null): el is HTMLElement {
  return (
    !!el &&
    typeof (el as HTMLElement).focus === 'function' &&
    el.matches(FOCUSABLE) &&
    !(el as HTMLInputElement).disabled
  );
}

function firstFocusableIn(el: Element | null): HTMLElement | null {
  if (!el) {
    return null;
  }

  if (isFocusable(el)) {
    return el;
  }

  const found = Array.from(el.querySelectorAll(FOCUSABLE)).find(isFocusable);

  return (found as HTMLElement | undefined) || null;
}

/** The control an `.invalid-feedback` element belongs to, or null when none is focusable. */
function controlFor(feedback: Element): HTMLElement | null {
  const id = feedback.id || '';
  const field = feedback.parentElement;

  if (id.endsWith('-error') && field) {
    const controlId = id.slice(0, -'-error'.length);
    const control = Array.from(field.querySelectorAll('[id]')).find(n => n.id === controlId) || null;
    const target = firstFocusableIn(control);

    if (target) {
      return target;
    }
  }

  return firstFocusableIn(field);
}

/** Returns true when an element received focus. */
export function focusFirstInvalidIn(root: Element | null | undefined): boolean {
  if (!root || typeof root.querySelectorAll !== 'function') {
    return false;
  }

  const candidates: HTMLElement[] = [];

  for (const feedback of Array.from(root.querySelectorAll('.invalid-feedback'))) {
    if (isHidden(feedback, root)) {
      continue;
    }

    const control = controlFor(feedback);

    if (control) {
      candidates.push(control);
      break;
    }
  }

  // A control marked invalid by its adapter without an EFI feedback element.
  const ariaInvalid = Array.from(root.querySelectorAll('[aria-invalid="true"]'))
    .filter(el => !isHidden(el, root))
    .map(el => firstFocusableIn(el))
    .find(Boolean);

  if (ariaInvalid) {
    candidates.push(ariaInvalid);
  }

  if (candidates.length === 0) {
    return false;
  }

  // Document order: the field the user reaches first.
  candidates.sort((a, b) => {
    if (a === b) {
      return 0;
    }

    // eslint-disable-next-line no-bitwise
    return a.compareDocumentPosition(b) & 4 /* DOCUMENT_POSITION_FOLLOWING */ ? -1 : 1;
  });

  candidates[0].focus();

  return true;
}

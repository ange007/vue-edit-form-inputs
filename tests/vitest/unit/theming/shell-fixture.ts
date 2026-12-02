import { mount, flushPromises } from '@vue/test-utils';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';
import { waitFor } from '../../helpers/waitFor';
// The host's one line for the bootstrap path: the bootstrap-vue-next field components are an opt-in entry.
import '../../../../src/entries/adapters/bootstrap-vue3';

/** The Bootstrap class names the core templates used to hard-code. */
export const BOOTSTRAP_TOKENS = [
  'form-label',
  'form-text',
  'text-muted',
  'invalid-feedback',
  'd-block',
  'd-flex',
  'text-center',
  'my-3',
  'mb-0',
  'mb-2',
  'mb-3',
  'mt-1',
  'mt-2',
  'mt-3',
  'me-1',
  'me-2',
  'ms-1',
  'ms-2',
  'spinner-border',
  'spinner-border-sm',
  'btn',
  'btn-sm',
  'btn-primary',
  'btn-danger',
  'btn-link',
  'btn-group',
  'btn-group-sm',
  'btn-group-vertical',
  'btn-outline-secondary',
  'btn-outline-danger',
  'btn-outline-info',
  'btn-outline-primary',
  'form-control',
  'form-check',
  'form-check-input',
  'form-check-label',
  'form-check-inline',
  'form-switch',
  'font-monospace',
  'alert',
  'alert-info',
  'alert-success',
  'alert-danger',
  'row',
  'col-md-6',
  'input-group',
  'input-group-prepend',
  'input-group-append',
  'card',
  'card-header',
  'card-body',
  'border',
  'rounded',
  'small',
  'fw-bold',
  'fw-semibold',
  'align-items-center',
  'align-items-start',
  'gap-2',
  'flex-grow-1',
  'flex-shrink-0',
  'p-2',
  'form-group',
  'sr-only',
  'visually-hidden'
];

const sel = (items: string[]) => items.map((text, i) => ({ value: String(i + 1), text }));

export const SHELL_SCHEMA: any[] = [
  { key: 'f_text', type: 'text', label: 'Text', description: 'A hint' },
  { key: 'f_req', type: 'text', label: 'Required', required: true },
  { key: 'f_textarea', type: 'textarea', label: 'Textarea' },
  { key: 'f_checkbox', type: 'checkbox', label: 'Checkbox' },
  {
    key: 'f_cbgroup',
    type: 'checkbox-group',
    label: 'Group',
    params: { items: sel(['a', 'b']) },
    options: sel(['a', 'b'])
  },
  { key: 'f_radio', type: 'radio', label: 'Radio', params: { items: sel(['a', 'b']) }, options: sel(['a', 'b']) },
  { key: 'f_switch', type: 'switch', label: 'Switch' },
  { key: 'f_image', type: 'image', label: 'Image' },
  {
    key: 'f_button',
    type: 'button',
    label: 'Button',
    buttons: [{ text: 'Go', variant: 'primary' }],
    params: { buttons: [{ text: 'Go' }] }
  },
  { key: 'f_map', type: 'map', label: 'Map' },
  { key: 'f_code', type: 'code', label: 'Code' },
  { key: 'f_rich', type: 'rich-text', label: 'Rich' },
  { key: 'f_editor', type: 'editor', label: 'Editor' },
  { key: 'f_drange', type: 'date-range', label: 'Range' },
  { key: 'f_dtime', type: 'date-time', label: 'DT' },
  { key: 'f_tags', type: 'tags', label: 'Tags' },
  {
    key: 'f_toggle',
    type: 'button-toggle-group',
    label: 'Toggle',
    params: { items: sel(['a', 'b']) },
    options: sel(['a', 'b'])
  },
  {
    type: 'columns',
    key: 'cols',
    inputs: [
      { key: 'c1', type: 'text', label: 'C1' },
      { key: 'c2', type: 'text', label: 'C2' }
    ]
  },
  { type: 'switch-section', key: 'swsec', label: 'Section', inputs: [{ key: 's1', type: 'text', label: 'S1' }] },
  { type: 'compact-list', key: 'clist', label: 'Compact', inputs: [{ key: 'x', type: 'text', label: 'X' }] },
  { type: 'list', key: 'alist', label: 'List', inputs: [{ key: 'y', type: 'text', label: 'Y' }] },
  { type: 'section', key: 'asection', label: 'Sec', inputs: [{ key: 'z', type: 'text', label: 'Z' }] },
  { type: 'multilang-section', key: 'mls', label: 'ML', inputs: [{ key: 'w', type: 'text', label: 'W' }] }
];

const LAZY_COMPONENT_NAMES = [
  'MapInput',
  'ImageInput',
  'CodeInput',
  'EditorInput',
  'DateRangeInput',
  'List',
  'CompactList',
  'MultiLangSection'
];

export async function mountShell(uiAdapter: string, extra: Record<string, any> = {}) {
  const wrapper = mount(EditFormInputs as any, {
    props: {
      schema: SHELL_SCHEMA,
      modelValue: { alist: [{ y: 'one' }], clist: [{ x: 'one' }], f_image: 'http://x/y.png' },
      uiAdapter,
      isMultiLang: true,
      showErrors: true
    },
    attachTo: document.body
  });

  await flushPromises();
  // The heavy inputs and structures load on first use.
  await waitFor(() => LAZY_COMPONENT_NAMES.every(name => wrapper.findComponent({ name }).exists()));
  await new Promise(r => setTimeout(r, 500));
  await flushPromises();

  if (extra.__validate !== false) {
    await (wrapper.vm as any).submit?.();
    await flushPromises();
    await new Promise(r => setTimeout(r, 50));
  }

  return wrapper;
}

/** The Bootstrap tokens present in each top-level field wrapper, by `data-input-type` + key order. */
export function bootstrapClassesByField(root: Element): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  const known = new Set(BOOTSTRAP_TOKENS);

  Array.from(root.querySelectorAll(':scope > .form-input-wrapper, :scope > .efi-field')).forEach((el, i) => {
    const seen = new Set<string>();

    for (const node of [el, ...Array.from(el.querySelectorAll('*'))]) {
      node.classList.forEach(c => known.has(c) && seen.add(c));
    }

    out[`${i}:${el.getAttribute('data-input-type')}`] = [...seen].sort();
  });

  return out;
}

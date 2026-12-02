// @vitest-environment jsdom
/**
 * GAP-5: ids are unique per form instance and per List row (U5, U5b), the same on every render
 * (no Math.random), and every label `for` / aria reference points at the control of its own field.
 */
import { mount } from '@vue/test-utils';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { defineComponent, h } from 'vue';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

let mounted: any[] = [];

afterEach(() => {
  mounted.forEach(w => w.unmount());
  mounted = [];
  vi.restoreAllMocks();
});

async function settle(wrapper: any) {
  for (let i = 0; i < 5; i++) {
    await wrapper.vm.$nextTick();
    await new Promise(r => setTimeout(r, 5));
  }
}

const FIELDS: any[] = [
  { type: 'text', key: 'name', label: 'Name', rules: ['required'] },
  { type: 'checkbox', key: 'agree', label: 'Agree' },
  {
    type: 'checkbox-group',
    key: 'tags',
    label: 'Tags',
    items: [
      { value: 'a', text: 'A' },
      { value: 'b', text: 'B' }
    ]
  }
];

/** Two forms in one page (a modal over a form), one app. */
const TwoForms = defineComponent({
  setup() {
    return () =>
      h('div', [
        h(EditFormInputs as any, { schema: FIELDS, modelValue: { name: '' }, options: { isFlatten: true } }),
        h(EditFormInputs as any, { schema: FIELDS, modelValue: { name: '' }, options: { isFlatten: true } })
      ]);
  }
});

const ids = (root: Element) => Array.from(root.querySelectorAll('[id]')).map(n => n.id);
const duplicates = (list: string[]) => list.filter((id, i) => list.indexOf(id) !== i);

/** Every label[for] and aria-describedby/labelledby/controls token resolves to exactly one element, inside `scope`. */
function brokenReferences(root: Element): string[] {
  const broken: string[] = [];
  const countOf = (id: string) => Array.from(root.querySelectorAll('[id]')).filter(n => n.id === id).length;

  root.querySelectorAll('label[for]').forEach(l => {
    const target = l.getAttribute('for') as string;

    if (countOf(target) !== 1) {
      broken.push(`label for="${target}" resolves to ${countOf(target)} elements`);
    }
  });

  root.querySelectorAll('[aria-describedby],[aria-labelledby],[aria-controls]').forEach(n => {
    for (const attr of ['aria-describedby', 'aria-labelledby', 'aria-controls']) {
      for (const token of (n.getAttribute(attr) || '').split(/\s+/).filter(Boolean)) {
        // An error element exists only while there is an error; a reference that resolves must resolve once.
        if (countOf(token) > 1) {
          broken.push(`${attr}="${token}" resolves to ${countOf(token)} elements`);
        }
      }
    }
  });

  return broken;
}

describe('U5: two forms on one page', () => {
  it('has no duplicate ids and every label points at its own control', async () => {
    const wrapper: any = mount(TwoForms, { attachTo: document.body });

    mounted.push(wrapper);
    await settle(wrapper);

    const root = wrapper.element as Element;

    expect(root.querySelectorAll('input').length).toBeGreaterThanOrEqual(6);
    expect(duplicates(ids(root))).toEqual([]);
    expect(brokenReferences(root)).toEqual([]);
  });

  it('a label click in the second form focuses the second form control', async () => {
    const wrapper: any = mount(TwoForms, { attachTo: document.body });

    mounted.push(wrapper);
    await settle(wrapper);

    const labels = Array.from((wrapper.element as Element).querySelectorAll('label')).filter(l =>
      l.textContent?.trim().startsWith('Name')
    );
    const second = labels[1] as HTMLLabelElement;
    const control = document.getElementById(second.getAttribute('for') as string) as HTMLElement;
    const forms = (wrapper.element as Element).children;

    expect(forms[1].contains(control)).toBe(true);
  });

  it('checkbox-group options carry ids of their own group', async () => {
    const wrapper: any = mount(TwoForms, { attachTo: document.body });

    mounted.push(wrapper);
    await settle(wrapper);

    const options = Array.from(
      (wrapper.element as Element).querySelectorAll(
        '.checkbox-group input[type=checkbox], input[type=checkbox][id*="opt"]'
      )
    );

    expect(options.length).toBeGreaterThanOrEqual(2);
    expect(duplicates(options.map(o => o.id))).toEqual([]);
  });
});

describe('U5b: List rows', () => {
  it('three rows have no duplicate ids, each label targets the control in its own row', async () => {
    const wrapper: any = mount(EditFormInputs as any, {
      props: {
        schema: [
          {
            type: 'list',
            key: 'rows',
            label: 'Rows',
            inputs: [{ type: 'text', key: 'cell', label: 'Cell', rules: ['required'] }]
          }
        ],
        modelValue: { rows: [{ cell: '' }, { cell: '' }, { cell: '' }] },
        options: { isFlatten: true }
      },
      attachTo: document.body
    });

    mounted.push(wrapper);
    await settle(wrapper);
    await wrapper.vm.validate();
    await settle(wrapper);

    const root = wrapper.element as Element;
    const cells = Array.from(root.querySelectorAll('input[id^="input_cell_"]'));

    expect(cells).toHaveLength(3);
    expect(duplicates(ids(root))).toEqual([]);
    expect(brokenReferences(root)).toEqual([]);

    // The label of row 3 focuses row 3's control, and the control's aria-describedby (the error) stays in its row.
    const rows = Array.from(root.querySelectorAll('.list-items > *'));

    expect(rows).toHaveLength(3);
    rows.forEach(row => {
      const label = row.querySelector('label[for]') as HTMLLabelElement;
      const control = row.querySelector('input[id^="input_cell_"]') as HTMLInputElement;

      expect(label.getAttribute('for')).toBe(control.id);

      const described = control.getAttribute('aria-describedby');

      if (described) {
        expect(row.querySelector('[id="' + described + '"]')).not.toBeNull();
      }
    });
  });
});

describe('deterministic ids', () => {
  it('no Math.random during mount, and a second app renders the same ids', async () => {
    const random = vi.spyOn(Math, 'random');
    const first: any = mount(TwoForms, { attachTo: document.body });

    await settle(first);
    const firstIds = ids(first.element);

    first.unmount();

    const second: any = mount(TwoForms, { attachTo: document.body });

    mounted.push(second);
    await settle(second);

    expect(firstIds.length).toBeGreaterThan(4);
    expect(ids(second.element)).toEqual(firstIds);
    expect(random).not.toHaveBeenCalled();
  });

  it('Tabs and Accordion ids are stable too', async () => {
    const random = vi.spyOn(Math, 'random');
    const warn = vi.spyOn(console, 'warn');
    const wrapper: any = mount(EditFormInputs as any, {
      props: {
        schema: [
          {
            type: 'tabs',
            key: 't',
            tabs: [
              { key: 'a', label: 'A', inputs: [{ type: 'text', key: 'x', label: 'X' }] },
              { key: 'b', label: 'B', inputs: [{ type: 'text', key: 'y', label: 'Y' }] }
            ]
          },
          {
            type: 'accordion',
            key: 'acc',
            sections: [{ key: 's', label: 'S', inputs: [{ type: 'text', key: 'z', label: 'Z' }] }]
          }
        ],
        modelValue: {},
        options: { isFlatten: true }
      },
      attachTo: document.body
    });

    mounted.push(wrapper);
    await settle(wrapper);

    expect(duplicates(ids(wrapper.element))).toEqual([]);
    expect(random).not.toHaveBeenCalled();
  });
});

// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { createSSRApp, h } from 'vue';
import { renderToString } from '@vue/server-renderer';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';
import { install } from '../../../../src/install';
import { inputComponents } from '../../../../src/components/inputComponents';

/**
 * The heavy inputs and structures load on first use. The server renderer awaits an async component, so the page the
 * server sends holds their markup (the client then hydrates it). The node environment also proves that none of the
 * lazily loaded modules touches `window` or `document` when it loads.
 *
 * EditFormInputs itself builds its fields in `onMounted`, so its server output is the form's shell for every field type,
 * lazy or not; the lazy components are therefore rendered here on their own, the way a host's template uses them.
 */
const renderApp = (root: any, props: Record<string, unknown>) =>
  renderToString(createSSRApp({ render: () => h(root, props) }));

const listInput = (inputs: any[] = []) => ({
  getKey: () => 'rows',
  getLabel: () => 'My Rows',
  getType: () => 'list',
  getOption: (name: string, fallback: any = undefined) =>
    ({ allowAdd: true, addButtonText: 'Add Item', itemLabelTemplate: 'Item {index}' })[name] ?? fallback,
  getInputs: () => inputs,
  toObject: () => ({ key: 'rows', inputs }),
  isDisabled: () => false,
  hasErrors: () => false
});

describe('SSR with lazily loaded inputs and structures', () => {
  it('this spec runs without a DOM', () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');
  });

  it('a form renders on the server with the lazy inputs and structures in its schema', async () => {
    const html = await renderToString(
      createSSRApp(EditFormInputs as any, {
        schema: [
          { type: 'list', key: 'rows', label: 'Rows', inputs: [{ key: 'name', type: 'text', label: 'Name' }] },
          { key: 'country', type: 'select', searchable: true, params: { items: [{ value: 'ua', text: 'Ukraine' }] } },
          { key: 'color', type: 'color-palette' }
        ],
        modelValue: { rows: [{ name: 'a' }], country: 'ua' }
      })
    );

    expect(html.startsWith('<div')).toBe(true);
  });

  it('a List renders its rows', async () => {
    const html = await renderApp(inputComponents.List, {
      input: listInput(),
      value: { rows: [{ name: 'first' }, { name: 'second' }] }
    });

    expect(html).toContain('My Rows');
    expect(html).toContain('Item 1');
    expect(html).toContain('Item 2');
    expect(html).toContain('Add Item');
  });

  it('a combobox renders its control with the chosen option, on its own and inside a select', async () => {
    const items = [
      { value: 'ua', text: 'Ukraine' },
      { value: 'pl', text: 'Poland' }
    ];

    for (const root of [inputComponents.ComboboxInput, inputComponents.SelectInput]) {
      const html = await renderApp(root, { items, modelValue: 'pl', searchable: true });

      expect(html).toContain('ss-control');
      expect(html).toContain('role="combobox"');
      expect(html).toContain('Poland');
    }
  });

  it('a color-palette, a gradient and a date-range render their controls', async () => {
    const palette = await renderApp(inputComponents.ColorPaletteInput, { modelValue: '#ff0000' });
    const gradient = await renderApp(inputComponents.GradientInput, { modelValue: null });
    const range = await renderApp(inputComponents.DateRangeInput, { modelValue: null });

    expect(palette).toContain('efi-color-palette');
    expect(gradient.length).toBeGreaterThan(50);
    expect(range.length).toBeGreaterThan(50);
  });

  it('install() registers the lazy wrappers, so app.use(plugin) loads nothing by itself', () => {
    const registered: Record<string, unknown> = {};

    install({
      component: (name: string, component: unknown) => (registered[name] = component),
      provide() {},
      config: { globalProperties: {} }
    } as any);

    expect(registered.List).toBe(inputComponents.List);
    expect(registered.MapInput).toBe(inputComponents.MapInput);
    expect(registered.TextInput).toBe(inputComponents.TextInput);
    expect((registered.List as any).__asyncLoader).toBeTypeOf('function');
    expect((registered.TextInput as any).__asyncLoader).toBeUndefined();
  });
});

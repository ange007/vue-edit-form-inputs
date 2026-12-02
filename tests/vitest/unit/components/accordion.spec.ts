import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import Accordion from '../../../../src/components/structure/Accordion/index.vue';

function makeInput(items: any[], opts: Record<string, any> = {}, key = '') {
  return {
    getKey: () => key,
    getLabel: () => 'My Accordion',
    getOption: (k: string, fallback?: any) => (k in opts ? opts[k] : fallback),
    toObject: () => ({ key, inputs: items }),
    isDisabled: () => false
  };
}

const stubs = { EditFormInputs: { template: '<div class="efi-stub" />' } };

const items = [
  { key: 'one', label: 'Item One', inputs: [{ key: 'a', type: 'text', label: 'A' }] },
  { key: 'two', label: 'Item Two', inputs: [{ key: 'b', type: 'text', label: 'B' }] },
  { key: 'three', label: 'Item Three', inputs: [{ key: 'c', type: 'text', label: 'C' }] }
];

describe('Accordion — rendering', () => {
  it('renders one header per item', () => {
    const w = mount(Accordion, { props: { input: makeInput(items), value: {} }, global: { stubs } });
    expect(w.findAll('.accordion-header')).toHaveLength(3);
  });

  it('renders item labels', () => {
    const w = mount(Accordion, { props: { input: makeInput(items), value: {} }, global: { stubs } });
    expect(w.text()).toContain('Item One');
    expect(w.text()).toContain('Item Two');
    expect(w.text()).toContain('Item Three');
  });

  it('renders main label', () => {
    const w = mount(Accordion, { props: { input: makeInput(items), value: {} }, global: { stubs } });
    expect(w.text()).toContain('My Accordion');
  });

  it('all items closed by default', () => {
    const w = mount(Accordion, { props: { input: makeInput(items), value: {} }, global: { stubs } });
    expect(w.findAll('.accordion-header--open')).toHaveLength(0);
  });

  it('opens first item when openFirst=true', () => {
    const w = mount(Accordion, {
      props: { input: makeInput(items, { openFirst: true }), value: {} },
      global: { stubs }
    });
    expect(w.findAll('.accordion-header--open')).toHaveLength(1);
  });

  it('opens items marked defaultOpen=true', () => {
    const itemsWithDefault = [
      { key: 'a', label: 'A', inputs: [], defaultOpen: false },
      { key: 'b', label: 'B', inputs: [], defaultOpen: true },
      { key: 'c', label: 'C', inputs: [], defaultOpen: true }
    ];
    const w = mount(Accordion, {
      props: { input: makeInput(itemsWithDefault, { multiple: true }), value: {} },
      global: { stubs }
    });
    expect(w.findAll('.accordion-header--open')).toHaveLength(2);
  });
});

describe('Accordion — toggle (single mode)', () => {
  it('opens clicked item', async () => {
    const w = mount(Accordion, { props: { input: makeInput(items), value: {} }, global: { stubs } });
    await w.findAll('.accordion-header')[1].trigger('click');
    expect(w.vm.openIndices).toEqual([1]);
  });

  it('closes when same item clicked again', async () => {
    const w = mount(Accordion, { props: { input: makeInput(items), value: {} }, global: { stubs } });
    await w.findAll('.accordion-header')[0].trigger('click');
    await w.findAll('.accordion-header')[0].trigger('click');
    expect(w.vm.openIndices).toEqual([]);
  });

  it('switches open item when different item clicked (single mode)', async () => {
    const w = mount(Accordion, { props: { input: makeInput(items), value: {} }, global: { stubs } });
    await w.findAll('.accordion-header')[0].trigger('click');
    await w.findAll('.accordion-header')[2].trigger('click');
    expect(w.vm.openIndices).toEqual([2]);
  });
});

describe('Accordion — toggle (multiple mode)', () => {
  it('keeps multiple items open simultaneously', async () => {
    const w = mount(Accordion, {
      props: { input: makeInput(items, { multiple: true }), value: {} },
      global: { stubs }
    });
    await w.findAll('.accordion-header')[0].trigger('click');
    await w.findAll('.accordion-header')[1].trigger('click');
    expect(w.vm.openIndices.sort()).toEqual([0, 1]);
  });

  it('toggles individual items independently', async () => {
    const w = mount(Accordion, {
      props: { input: makeInput(items, { multiple: true }), value: {} },
      global: { stubs }
    });
    await w.findAll('.accordion-header')[0].trigger('click');
    await w.findAll('.accordion-header')[1].trigger('click');
    await w.findAll('.accordion-header')[0].trigger('click');
    expect(w.vm.openIndices).toEqual([1]);
  });
});

describe('Accordion — disabled', () => {
  it('disables headers when disabled', () => {
    const input = makeInput(items);
    input.isDisabled = () => true;
    const w = mount(Accordion, { props: { input, value: {} }, global: { stubs } });
    w.findAll('.accordion-header').forEach(h => {
      expect((h.element as HTMLButtonElement).disabled).toBe(true);
    });
  });

  it('does not toggle when disabled', async () => {
    const input = makeInput(items);
    input.isDisabled = () => true;
    const w = mount(Accordion, { props: { input, value: {} }, global: { stubs } });
    await w.findAll('.accordion-header')[0].trigger('click');
    expect(w.vm.openIndices).toEqual([]);
  });
});

describe('Accordion — flush mode', () => {
  it('applies flush class', () => {
    const w = mount(Accordion, { props: { input: makeInput(items, { flush: true }), value: {} }, global: { stubs } });
    expect(w.classes()).toContain('accordion-wrapper--flush');
  });
});

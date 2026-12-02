/**
 * Phase 10E: ARIA + a11y assertions.
 * Verifies key accessibility attributes on inputs and structural components.
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import NativeTextAdapter from '../../../../src/components/inputs/text/adapters/native.vue';
import NativeTabsAdapter from '../../../../src/components/structure/Tabs/adapters/native.vue';
import Accordion from '../../../../src/components/structure/Accordion/index.vue';

describe('Native text adapter — ARIA', () => {
  it('aria-invalid omitted when no error', () => {
    const w = mount(NativeTextAdapter, { props: { id: 'x', modelValue: '' } });
    expect(w.find('input').attributes('aria-invalid')).toBeUndefined();
  });

  it('aria-invalid="true" when errorMessage set', () => {
    const w = mount(NativeTextAdapter, { props: { id: 'x', modelValue: '', errorMessage: 'oops' } });
    expect(w.find('input').attributes('aria-invalid')).toBe('true');
  });

  it('aria-required="true" when required', () => {
    const w = mount(NativeTextAdapter, { props: { id: 'x', modelValue: '', required: true } });
    expect(w.find('input').attributes('aria-required')).toBe('true');
  });

  it('aria-describedby points to error id when error present', () => {
    const w = mount(NativeTextAdapter, { props: { id: 'my-id', modelValue: '', errorMessage: 'fail' } });
    expect(w.find('input').attributes('aria-describedby')).toBe('my-id_error');
  });

  it('no aria-describedby when no error', () => {
    const w = mount(NativeTextAdapter, { props: { id: 'x', modelValue: '' } });
    expect(w.find('input').attributes('aria-describedby')).toBeUndefined();
  });
});

describe('Native Tabs adapter — ARIA + keyboard', () => {
  const tabs = [
    { key: 'a', label: 'Tab A' },
    { key: 'b', label: 'Tab B' },
    { key: 'c', label: 'Tab C' }
  ];

  it('tablist role on nav', () => {
    const w = mount(NativeTabsAdapter, { props: { tabs, activeIndex: 0, tabId: 'test' } });
    expect(w.find('[role="tablist"]').exists()).toBe(true);
  });

  it('aria-selected on active tab', () => {
    const w = mount(NativeTabsAdapter, { props: { tabs, activeIndex: 1, tabId: 'test' } });
    const buttons = w.findAll('[role="tab"]');
    expect(buttons[0].attributes('aria-selected')).toBe('false');
    expect(buttons[1].attributes('aria-selected')).toBe('true');
  });

  it('aria-controls links tab to panel', () => {
    const w = mount(NativeTabsAdapter, { props: { tabs, activeIndex: 0, tabId: 'test' } });
    const buttons = w.findAll('[role="tab"]');
    expect(buttons[0].attributes('aria-controls')).toBe('tabpanel-test-0');
  });

  it('tabindex 0 on active tab, -1 on inactive (roving tabindex)', () => {
    const w = mount(NativeTabsAdapter, { props: { tabs, activeIndex: 1, tabId: 't' } });
    const buttons = w.findAll('[role="tab"]');
    expect(buttons[0].attributes('tabindex')).toBe('-1');
    expect(buttons[1].attributes('tabindex')).toBe('0');
  });

  it('panel role + aria-labelledby', () => {
    const w = mount(NativeTabsAdapter, { props: { tabs, activeIndex: 0, tabId: 't' } });
    const panels = w.findAll('[role="tabpanel"]');
    expect(panels[0].attributes('aria-labelledby')).toBe('tab-t-0');
  });

  it('inactive panels are hidden', () => {
    const w = mount(NativeTabsAdapter, { props: { tabs, activeIndex: 0, tabId: 't' } });
    const panels = w.findAll('[role="tabpanel"]');
    expect(panels[0].attributes('hidden')).toBeUndefined();
    expect(panels[1].attributes('hidden')).toBeDefined();
  });

  it('ArrowRight emits select-tab with next index', async () => {
    const w = mount(NativeTabsAdapter, { props: { tabs, activeIndex: 0, tabId: 't' } });
    await w.findAll('[role="tab"]')[0].trigger('keydown', { key: 'ArrowRight' });
    expect(w.emitted('select-tab')![0][0]).toBe(1);
  });

  it('ArrowLeft cycles back from first to last', async () => {
    const w = mount(NativeTabsAdapter, { props: { tabs, activeIndex: 0, tabId: 't' } });
    await w.findAll('[role="tab"]')[0].trigger('keydown', { key: 'ArrowLeft' });
    expect(w.emitted('select-tab')![0][0]).toBe(2);
  });

  it('Home jumps to first', async () => {
    const w = mount(NativeTabsAdapter, { props: { tabs, activeIndex: 2, tabId: 't' } });
    await w.findAll('[role="tab"]')[2].trigger('keydown', { key: 'Home' });
    expect(w.emitted('select-tab')![0][0]).toBe(0);
  });

  it('End jumps to last', async () => {
    const w = mount(NativeTabsAdapter, { props: { tabs, activeIndex: 0, tabId: 't' } });
    await w.findAll('[role="tab"]')[0].trigger('keydown', { key: 'End' });
    expect(w.emitted('select-tab')![0][0]).toBe(2);
  });

  it('Enter activates current tab', async () => {
    const w = mount(NativeTabsAdapter, { props: { tabs, activeIndex: 0, tabId: 't' } });
    await w.findAll('[role="tab"]')[1].trigger('keydown', { key: 'Enter' });
    expect(w.emitted('select-tab')![0][0]).toBe(1);
  });
});

describe('Accordion — ARIA + keyboard', () => {
  const items = [
    { key: 'one', label: 'One', inputs: [] },
    { key: 'two', label: 'Two', inputs: [] },
    { key: 'three', label: 'Three', inputs: [] }
  ];
  const stubs = { EditFormInputs: { template: '<div />' } };
  const makeInput = (opts = {}) => ({
    getKey: () => '',
    getLabel: () => 'Acc',
    getOption: (k: string, fb: any) => (k in opts ? (opts as any)[k] : fb),
    toObject: () => ({ inputs: items }),
    isDisabled: () => false
  });

  it('aria-expanded reflects open state', () => {
    const w = mount(Accordion, {
      props: { input: makeInput({ openFirst: true }), value: {} },
      global: { stubs }
    });
    const headers = w.findAll('.accordion-header');
    expect(headers[0].attributes('aria-expanded')).toBe('true');
    expect(headers[1].attributes('aria-expanded')).toBe('false');
  });

  it('aria-controls links header to body', () => {
    const w = mount(Accordion, {
      props: { input: makeInput(), value: {} },
      global: { stubs }
    });
    const header = w.findAll('.accordion-header')[0];
    const ariaControls = header.attributes('aria-controls');
    expect(ariaControls).toBeTruthy();
    expect(ariaControls).toMatch(/accordion-body-/);
  });

  it('body has region role + aria-labelledby', () => {
    const w = mount(Accordion, {
      props: { input: makeInput({ openFirst: true }), value: {} },
      global: { stubs }
    });
    const body = w.find('.accordion-body');
    expect(body.attributes('role')).toBe('region');
    expect(body.attributes('aria-labelledby')).toMatch(/accordion-header-/);
  });

  it('Escape collapses opened item', async () => {
    const w = mount(Accordion, {
      props: { input: makeInput({ openFirst: true }), value: {} },
      global: { stubs }
    });
    expect(w.vm.openIndices).toEqual([0]);
    await w.findAll('.accordion-header')[0].trigger('keydown', { key: 'Escape' });
    expect(w.vm.openIndices).toEqual([]);
  });

  it('ArrowDown / ArrowUp do not throw (focus management)', async () => {
    const w = mount(Accordion, {
      props: { input: makeInput(), value: {} },
      global: { stubs }
    });
    expect(() => w.findAll('.accordion-header')[0].trigger('keydown', { key: 'ArrowDown' })).not.toThrow();
    expect(() => w.findAll('.accordion-header')[0].trigger('keydown', { key: 'ArrowUp' })).not.toThrow();
  });
});

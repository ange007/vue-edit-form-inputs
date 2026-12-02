/**
 * The production adapter family: EditFormInputs with `ui-adapter="bootstrap-vue3"`
 * on the REAL bootstrap-vue-next 1.2 (what host apps run on Vue 3.5).
 *
 *  - Tabs: bootstrap-vue-next 1.x BTabs is driven by `v-model:index` (a number);
 *    its `modelValue` is the tab ID (a string). The adapter used to bind the
 *    number to `modelValue`, so no tab was active, clicks did nothing and EFI
 *    never learned the active tab.
 *  - Tags: an empty value reaches the adapter as `null` (the field store's
 *    empty value), which `withDefaults` does not cover, and BFormTags crashed.
 */
import { describe, it, expect } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';

import EditFormInputs from '../../../../src/components/EditFormInputs.vue';
import TabsStructure from '../../../../src/components/structure/Tabs/index.vue';
import { waitFor } from '../../helpers/waitFor';
// The host's one line: the bootstrap-vue-next field components are an opt-in entry.
import '../../../../src/entries/adapters/bootstrap-vue3';

/** The adapters are async components (dynamic import): they need a macrotask to resolve. */
const settle = async () => {
  await flushPromises();
  await new Promise(resolve => setTimeout(resolve, 400));
  await flushPromises();
};

const tabsSchema = [
  {
    type: 'tabs',
    inputs: [
      { key: 'first', label: 'First tab', inputs: [{ key: 'name', type: 'text', label: 'Name' }] },
      { key: 'second', label: 'Second tab', inputs: [{ key: 'email', type: 'text', label: 'Email' }] }
    ]
  }
];

const mountTabs = async (extra: Record<string, any> = {}) => {
  const wrapper = mount(EditFormInputs, {
    props: { modelValue: {}, schema: tabsSchema, uiAdapter: 'bootstrap-vue3', isFlatten: true, ...extra },
    attachTo: document.body
  });
  await waitFor(() => wrapper.findComponent(TabsStructure).exists());
  await settle();
  return wrapper;
};

describe('Tabs on bootstrap-vue-next 1.2 (ui-adapter bootstrap-vue3)', () => {
  it('renders the real BTabs with the first tab active', async () => {
    const wrapper = await mountTabs();

    const links = wrapper.findAll('.nav-tabs .nav-link');
    expect(links.map(link => link.text())).toEqual(['First tab', 'Second tab']);
    expect(links[0].classes()).toContain('active');
    expect(links[1].classes()).not.toContain('active');

    const panes = wrapper.findAll('.tab-pane');
    expect(panes[0].classes()).toContain('active');
    expect(panes[1].classes()).not.toContain('active');

    const tabs = wrapper.findComponent(TabsStructure);
    expect((tabs.vm as any).activeTabIndex).toBe(0);
    wrapper.unmount();
  });

  it('clicking a tab switches the panel and EFI follows (state and tab-changed)', async () => {
    const wrapper = await mountTabs();
    const tabs = wrapper.findComponent(TabsStructure);

    await wrapper.findAll('.nav-tabs .nav-link')[1].trigger('click');
    await settle();

    const links = wrapper.findAll('.nav-tabs .nav-link');
    expect(links[1].classes()).toContain('active');
    expect(links[0].classes()).not.toContain('active');
    expect(wrapper.findAll('.tab-pane')[1].classes()).toContain('active');

    expect((tabs.vm as any).activeTabIndex).toBe(1);
    const changed = tabs.emitted('tab-changed');
    expect(changed).toBeTruthy();
    const last = changed![changed!.length - 1][0] as any;
    expect(last.index).toBe(1);
    expect(last.previousIndex).toBe(0);
    wrapper.unmount();
  });

  it('a tab can be switched back, and the same tab is not reported twice', async () => {
    const wrapper = await mountTabs();
    const tabs = wrapper.findComponent(TabsStructure);

    await wrapper.findAll('.nav-tabs .nav-link')[1].trigger('click');
    await settle();
    await wrapper.findAll('.nav-tabs .nav-link')[0].trigger('click');
    await settle();

    expect((tabs.vm as any).activeTabIndex).toBe(0);
    expect(wrapper.findAll('.nav-tabs .nav-link')[0].classes()).toContain('active');
    const indexes = tabs.emitted('tab-changed')!.map(args => (args[0] as any).index);
    expect(indexes).toEqual([1, 0]);
    wrapper.unmount();
  });
});

describe('Tags on bootstrap-vue-next 1.2 (ui-adapter bootstrap-vue3)', () => {
  const tagsSchema = [{ key: 'tags', type: 'tags', label: 'Tags' }];

  for (const [name, modelValue] of [
    ['no value', {}],
    ['a null value', { tags: null }],
    ['an undefined value', { tags: undefined }],
    ['an empty array', { tags: [] }]
  ] as const) {
    it(`renders with ${name} without crashing`, async () => {
      const wrapper = mount(EditFormInputs, {
        props: { modelValue, schema: tagsSchema, uiAdapter: 'bootstrap-vue3', isFlatten: true },
        attachTo: document.body
      });
      await settle();

      expect(wrapper.find('input.b-form-tags-input, .b-form-tags input').exists()).toBe(true);
      expect(wrapper.findAll('.b-form-tag')).toHaveLength(0);
      wrapper.unmount();
    });
  }

  it('shows the existing tags', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: { tags: ['red', 'green'] },
        schema: tagsSchema,
        uiAdapter: 'bootstrap-vue3',
        isFlatten: true
      },
      attachTo: document.body
    });
    await settle();
    expect(wrapper.findAll('.b-form-tag').map(tag => tag.text())).toEqual(['red', 'green']);
    wrapper.unmount();
  });

  it('typing a tag and pressing Enter emits the new list', async () => {
    const wrapper = mount(EditFormInputs, {
      props: { modelValue: { tags: null }, schema: tagsSchema, uiAdapter: 'bootstrap-vue3', isFlatten: true },
      attachTo: document.body
    });
    await settle();

    const input = wrapper.find('.b-form-tags input');
    await input.setValue('vue');
    await input.trigger('keydown', { key: 'Enter' });
    await settle();

    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted).toBeTruthy();
    expect((emitted![emitted!.length - 1][0] as any).tags).toEqual(['vue']);
    wrapper.unmount();
  });
});

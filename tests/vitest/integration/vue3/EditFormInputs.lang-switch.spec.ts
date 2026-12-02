// @vitest-environment jsdom
/**
 * A language switch must NOT remount the field wrappers.
 *
 * Regression guard for efi-ux-lang-switch-remounts-fields: the wrapper
 * `:key` used to include `currentLang`, so toggling EN/UK destroyed and
 * recreated every input. That lost focus, scroll, open pickers, half-typed
 * IME text and made dependent selects refetch their dataUrls on every switch.
 *
 * This spec mounts the REAL components (no stubs for TextInput/SelectInput)
 * and proves the opposite: switching the form language keeps the same input
 * instances, keeps focus inside the field, issues no extra dataUrls request,
 * and still shows the new language's translated value.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';
import TextInput from '../../../../src/components/inputs/text/index.vue';
import SelectInput from '../../../../src/components/inputs/select/index.vue';

// waitAll: apply reactive renders, then flush pending microtasks/timers
function waitAll(wrapper: any) {
  return Promise.resolve()
    .then(() => wrapper.vm.$nextTick())
    .then(() => new Promise(resolve => setTimeout(resolve, 10)));
}

describe('EditFormInputs - language switch keeps fields mounted', () => {
  let wrapper: any;
  const httpGet = vi.fn(async () => ({ data: { country: [{ value: 'uk', text: 'United Kingdom' }] } }));

  beforeEach(async () => {
    httpGet.mockClear();
    const schema = [
      { type: 'text', key: 'title', label: 'Title', multiLang: true },
      {
        type: 'select',
        key: 'city',
        label: 'City',
        data_urls: { country: '/api/countries' }
      }
    ];

    wrapper = mount(EditFormInputs as any, {
      props: {
        modelValue: {
          title: { en: 'Hello', uk: 'Привіт' },
          city: 'london'
        },
        schema,
        isMultiLang: true,
        httpGet
      },
      attachTo: document.body
    });

    // let mount() + the select's fetchDataUrls(mounted) settle
    await waitAll(wrapper);
  });

  afterEach(() => {
    wrapper.unmount();
  });

  it('keeps the same TextInput instance across a language switch', async () => {
    const before = wrapper.findComponent(TextInput).vm;

    wrapper.vm.currentLang = 'uk';
    await waitAll(wrapper);

    const after = wrapper.findComponent(TextInput).vm;
    // `.vm` of a component with setup() is a fresh proxy per lookup: compare the instances behind it
    expect(after.$).toBe(before.$);
  });

  it('keeps focus in the active field across a language switch', async () => {
    const inputEl = document.querySelector('[id^="input_title_0"]') as HTMLInputElement | null;

    expect(inputEl).toBeTruthy();
    inputEl!.focus();
    expect(document.activeElement).toBe(inputEl);

    wrapper.vm.currentLang = 'uk';
    await waitAll(wrapper);

    expect(document.activeElement).toBe(inputEl);
  });

  it('issues no extra dataUrls request on a language switch', async () => {
    // the select fetched once in mounted() (pre-filled city value)
    expect(wrapper.findComponent(SelectInput).exists()).toBe(true);
    expect(httpGet).toHaveBeenCalledTimes(1);

    wrapper.vm.currentLang = 'uk';
    await waitAll(wrapper);

    // no remount => mounted() did not fire again => no refetch
    expect(httpGet).toHaveBeenCalledTimes(1);
  });

  it("shows the new language's translated value without a remount", async () => {
    const inputEl = document.querySelector('[id^="input_title_0"]') as HTMLInputElement | null;

    expect(inputEl).toBeTruthy();
    expect(inputEl!.value).toBe('Hello');

    wrapper.vm.currentLang = 'uk';
    await waitAll(wrapper);

    // same DOM node: the adapter updated in place rather than being replaced
    expect(inputEl!.value).toBe('Привіт');
    expect(document.querySelector('[id^="input_title_0"]')).toBe(inputEl);
  });
});

// @vitest-environment jsdom
/**
 * GAP-18: the page-builder markup (the override badge in the label, the inherit button under the
 * field, the theme-color-tokens key) is not in the core field template any more. A host fills the
 * `label-append` and `after-field` slots; with the same markup in them the DOM is the one the core
 * used to render (vue-block-builder passes exactly this).
 */
import fs from 'fs';
import path from 'path';
import { describe, it, expect } from 'vitest';
import { h, provide, defineComponent } from 'vue';
import { mount } from '@vue/test-utils';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';
import { settle, mountForm } from '../../helpers/mountForm';

const SCHEMA = [
  {
    type: 'text',
    key: 'title',
    label: 'Title',
    required: true,
    hasOverridesBelow: ['tablet', 'mobile'],
    responsiveOverride: true,
    onInherit: () => {}
  }
];

/** The slots vue-block-builder fills: the markup the core template used to carry. */
const vbbSlots = {
  'label-append': ({ field }: any) =>
    field.hasOverridesBelow && field.hasOverridesBelow.length > 0
      ? h('span', { class: 'pb-override-badge', title: 'Overridden on: ' + field.hasOverridesBelow.join(', ') }, '●')
      : null,
  'after-field': ({ field }: any) =>
    field.responsiveOverride && typeof field.onInherit === 'function'
      ? h('button', { type: 'button', class: 'pb-inherit-btn', onClick: () => field.onInherit() }, '↺ Inherit')
      : null
};

describe('core field template has no page-builder markup', () => {
  it('renders no pb-* element and no pb-* class without the slots', async () => {
    const form = await mountForm(SCHEMA);

    expect(form.html()).not.toContain('pb-override-badge');
    expect(form.html()).not.toContain('pb-inherit-btn');
  });

  it('the source of the component and the color palette carry no pb-* name apart from the legacy inject key', () => {
    const root = path.resolve(__dirname, '../../../../src');
    const form = fs.readFileSync(path.join(root, 'components/EditFormInputs.vue'), 'utf8');
    const palette = fs.readFileSync(path.join(root, 'components/inputs/color-palette/index.vue'), 'utf8');

    expect(form).not.toMatch(/pb-|responsiveOverride|hasOverridesBelow|onInherit/);
    expect(palette.match(/pb-[a-z-]+/g)).toEqual(['pb-theme-color-tokens']);
  });
});

describe('the slots a host fills', () => {
  it('label-append puts the badge in the label, after the required marker', async () => {
    const form = await mountForm(SCHEMA, {}, vbbSlots);
    const label = form.find('label');
    const badge = label.find('.pb-override-badge');

    expect(badge.exists()).toBe(true);
    expect(badge.attributes('title')).toBe('Overridden on: tablet, mobile');
    expect(badge.text()).toBe('●');

    const classes = Array.from(label.element.children).map((el: any) => el.className);

    expect(classes).toEqual(['efi-required', 'efi-visually-hidden', 'pb-override-badge']);
  });

  it('after-field puts the button after the control, and calls the callback of the field', async () => {
    let inherited = 0;
    const schema = [
      {
        ...SCHEMA[0],
        onInherit: () => {
          inherited++;
        }
      }
    ];
    const form = await mountForm(schema, {}, vbbSlots);
    const wrapper = form.find('.form-input-wrapper > div');
    const kids = Array.from(wrapper.element.children).map(
      (el: any) => el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).split(' ')[0] : '')
    );

    expect(kids[kids.length - 1]).toBe('button.pb-inherit-btn');
    expect(form.find('button.pb-inherit-btn').text()).toBe('↺ Inherit');

    await form.find('button.pb-inherit-btn').trigger('click');
    expect(inherited).toBe(1);
  });

  it('the slots have the scope of the field slots, so the host can read the input object', async () => {
    let scope: any = null;

    await mountForm(
      SCHEMA,
      {},
      {
        'label-append': (s: any) => {
          scope = s;
          return null;
        }
      }
    );

    expect(scope.field.key).toBe('title');
    expect(scope.input.getKey()).toBe('title');
    expect(typeof scope.update).toBe('function');
  });

  it('they reach the fields inside a Section', async () => {
    const form = await mountForm([{ type: 'section', key: 's', label: 'S', inputs: SCHEMA }], {}, vbbSlots);

    expect(form.find('.pb-override-badge').exists()).toBe(true);
    expect(form.find('.pb-inherit-btn').exists()).toBe(true);
  });

  it('the color palette reads the neutral efiThemeColorTokens key, and the old key still works', async () => {
    const tokens = [{ name: 'brand', label: 'Brand', cssVar: '--efi-test-brand' }];
    document.documentElement.style.setProperty('--efi-test-brand', '#ff0000');
    const Host = (key: string) =>
      defineComponent({
        setup() {
          provide(key, tokens);

          return () =>
            h(EditFormInputs as any, {
              schema: [{ type: 'color-palette', key: 'c', useThemeColors: true }],
              modelValue: {}
            });
        }
      });

    for (const key of ['efiThemeColorTokens', 'pb-theme-color-tokens']) {
      const wrapper: any = mount(Host(key) as any, { attachTo: document.body });

      await settle(wrapper);
      expect(wrapper.find('button[title="Brand"]').exists(), key).toBe(true);
      wrapper.unmount();
    }

    document.documentElement.style.removeProperty('--efi-test-brand');
  });
});

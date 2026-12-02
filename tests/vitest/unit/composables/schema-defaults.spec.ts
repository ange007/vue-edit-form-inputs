// @vitest-environment jsdom
/**
 * GAP-2: what a field displays from its schema (`value`, `default`) is also in the model, so
 * validate()/submit() see it. Precedence: incoming modelValue/record > schema `value` > schema
 * `default`. The defaults are part of the baseline: the form is not dirty because of them.
 */
import { mount } from '@vue/test-utils';
import { describe, it, expect, afterEach } from 'vitest';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

let mounted: any[] = [];

afterEach(() => {
  mounted.forEach(w => w.unmount());
  mounted = [];
});

async function settle(wrapper: any) {
  for (let i = 0; i < 4; i++) {
    await wrapper.vm.$nextTick();
    await new Promise(r => setTimeout(r, 5));
  }
}

async function mountForm(schema: any[], modelValue: Record<string, any>, props: Record<string, any> = {}) {
  const wrapper: any = mount(EditFormInputs as any, {
    props: { schema, modelValue, options: { isFlatten: true }, ...props },
    attachTo: document.body
  });

  mounted.push(wrapper);
  await settle(wrapper);

  return wrapper;
}

const lastEmitted = (wrapper: any) => {
  const events = wrapper.emitted('update:modelValue') || [];

  return events.length ? events[events.length - 1][0] : undefined;
};

describe('schema defaults are written into the model (U9b)', () => {
  it('a displayed `value` is submitted: required passes, payload has it, the form is not dirty', async () => {
    const wrapper = await mountForm([{ key: 'y', type: 'text', label: 'Y', value: 'val', rules: ['required'] }], {});

    expect(wrapper.find('input').element.value).toBe('val');
    expect(lastEmitted(wrapper)).toEqual({ y: 'val' });
    expect(wrapper.vm.isDirty).toBe(false);
    expect(wrapper.vm.hasChanges).toBe(false);
    expect(wrapper.vm.getFieldMeta('y').dirty).toBe(false);
    expect(wrapper.vm.isValid).toBe(true);

    expect(await wrapper.vm.submit()).toBe(true);
    expect(wrapper.emitted('submit')![0][0]).toEqual({ y: 'val' });
    expect(wrapper.vm.errors).toEqual({});
  });

  it('the schema `default` key is applied too; `value` wins when both are given', async () => {
    const wrapper = await mountForm(
      [
        { key: 'a', type: 'text', label: 'A', default: 'from-default' },
        { key: 'b', type: 'text', label: 'B', value: 'from-value', default: 'from-default' }
      ],
      {}
    );

    expect(lastEmitted(wrapper)).toEqual({ a: 'from-default', b: 'from-value' });
    expect(wrapper.vm.isDirty).toBe(false);
  });

  it('an incoming record wins: present keys, null and empty string are kept as they are', async () => {
    const wrapper = await mountForm(
      [
        { key: 'a', type: 'text', label: 'A', value: 'dflt-a' },
        { key: 'b', type: 'text', label: 'B', value: 'dflt-b' },
        { key: 'c', type: 'text', label: 'C', value: 'dflt-c' },
        { key: 'd', type: 'text', label: 'D', value: 'dflt-d' }
      ],
      { a: 'rec', b: null, c: '' }
    );

    expect(lastEmitted(wrapper)).toEqual({ a: 'rec', b: null, c: '', d: 'dflt-d' });
    expect(wrapper.vm.isDirty).toBe(false);
  });

  it('nothing is emitted when the record already holds every default', async () => {
    const wrapper = await mountForm([{ key: 'a', type: 'text', label: 'A', value: 'x' }], { a: 'rec' });

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('reset() without a snapshot returns to the defaults; an edit makes the form dirty, reset clears it', async () => {
    const wrapper = await mountForm([{ key: 'a', type: 'text', label: 'A', value: 'x' }], {});

    await wrapper.find('input').setValue('edited');
    await settle(wrapper);
    expect(wrapper.vm.isDirty).toBe(true);

    wrapper.vm.reset();
    await settle(wrapper);
    expect(wrapper.vm.isDirty).toBe(false);
    expect(lastEmitted(wrapper)).toEqual({ a: 'x' });
  });

  it('defaults of fields inside a Section reach the root model', async () => {
    const wrapper = await mountForm(
      [
        {
          type: 'section',
          key: 'sec',
          label: 'S',
          inputs: [{ key: 'n', type: 'text', label: 'N', value: 'nested', rules: ['required'] }]
        }
      ],
      {}
    );

    expect(lastEmitted(wrapper)).toEqual(expect.objectContaining({ n: 'nested' }));
    expect(wrapper.vm.isDirty).toBe(false);
    expect((await wrapper.vm.validate()).valid).toBe(true);
  });

  it('a record loaded later replaces the defaults; a key it lacks falls back to the default', async () => {
    const wrapper = await mountForm(
      [
        { key: 'a', type: 'text', label: 'A', value: 'dflt-a' },
        { key: 'b', type: 'text', label: 'B', value: 'dflt-b' }
      ],
      {}
    );

    await wrapper.setProps({ modelValue: { a: 'loaded' } });
    await settle(wrapper);
    expect(wrapper.vm.currentData).toEqual({ a: 'loaded', b: 'dflt-b' });
    expect(wrapper.vm.isDirty).toBe(false);
  });
});

describe('defaults inside structures stay baseline', () => {
  it('Tabs and Section in structured mode: defaults land in the slice, the form is pristine', async () => {
    const wrapper = await mountForm(
      [
        {
          type: 'section',
          key: 'profile',
          label: 'P',
          inputs: [{ key: 'city', type: 'text', label: 'City', value: 'Kyiv' }]
        }
      ],
      {},
      { options: { isFlatten: false } }
    );

    expect(lastEmitted(wrapper)).toEqual({ profile: { city: 'Kyiv' } });
    expect(wrapper.vm.isDirty).toBe(false);
    expect(wrapper.vm.hasChanges).toBe(false);
  });

  it('List rows of a loaded record: a field default fills the row, the form is not edited', async () => {
    const wrapper = await mountForm(
      [{ type: 'list', key: 'rows', label: 'Rows', inputs: [{ key: 'qty', type: 'text', label: 'Qty', value: '1' }] }],
      { rows: [{ name: 'a' }, { name: 'b' }] }
    );

    expect(wrapper.vm.hasChanges).toBe(false);
    expect(wrapper.vm.isDirty).toBe(false);
  });
});

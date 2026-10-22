// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { describe, it, expect } from 'vitest';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

/**
 * Regression guard for the compact-list "No items" bug (and its write-path
 * corruption twin). The unit tests in compact-list.spec.ts mount CompactList
 * DIRECTLY with `modelValue: <array>` — a mode that never happens in
 * production and which hid the bug. In real use, EditFormInputs renders a
 * structure input with `:value="currentData"` (the WHOLE parent object) and
 * `:input="input"`, expecting the component to self-slice its own array by
 * key. This test drives THAT path — the same one every vue-block-builder
 * section repeater (Statistics/Gallery/PricingTable/…) uses.
 */
function waitAll(wrapper: any) {
    return Promise.resolve()
        .then(() => wrapper.vm.$nextTick())
        .then(() => new Promise(resolve => setTimeout(resolve, 10)));
}

const SCHEMA = [
    {
        type: 'compact-list',
        key: 'stats',
        label: 'Stats',
        inputs: [
            { type: 'text', key: 'value', label: 'Value' },
            { type: 'text', key: 'label', label: 'Label' }
        ]
    }
];

const DATA = {
    stats: [
        { value: '2M+', label: 'Checks' },
        { value: '5K+', label: 'Workers' },
        { value: '98%', label: 'Fraud caught' }
    ]
};

describe('CompactList via EditFormInputs (production structure-input path)', () => {
    it('renders one row per item from a whole-object value (not "No items")', async () => {
        const wrapper = mount(EditFormInputs as any, {
            props: {
                schema: SCHEMA,
                modelValue: DATA,
                options: { isFlatten: false }
            }
        });

        await waitAll(wrapper);

        expect(wrapper.findAll('.cl-item').length).toBe(3);
        expect(wrapper.text()).not.toContain('No items');
    });

    it('add emits a KEYED patch with the array intact ({ stats: [...] })', async () => {
        const wrapper = mount(EditFormInputs as any, {
            props: {
                schema: SCHEMA,
                modelValue: DATA,
                options: { isFlatten: false }
            }
        });

        await waitAll(wrapper);
        await wrapper.find('button.cl-add').trigger('click');
        await waitAll(wrapper);

        const emitted = wrapper.emitted('update:modelValue');

        expect(emitted).toBeTruthy();

        // The final emitted form data must still carry `stats` as an array
        // (grown by one) — never numeric-index keys spread into the root.
        const lastPayload: any = emitted![emitted!.length - 1][0];

        expect(Array.isArray(lastPayload.stats)).toBe(true);
        expect(lastPayload.stats.length).toBe(4);
        expect(lastPayload).not.toHaveProperty('0');
    });
});

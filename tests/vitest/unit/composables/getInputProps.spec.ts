/**
 * Regression test for getInputProps — 3-tier schema separation.
 *
 * Architecture under test:
 *   - Top-level schema: ONLY universal keys (type, key, label, value, items,
 *     rules, conditions, multiLang, currentLanguage, availableLanguages, name,
 *     class, style, placeholder, disabled, readonly, required, helpText, inputs)
 *   - schema.options.*: component-specific config — spread as Vue component
 *     props (snake_case → camelCase)
 *   - schema.props: native HTML attrs passthrough — passed as `htmlAttrs` prop
 *     (NOT spread/flattened) so components can opt-in to v-bind="htmlAttrs"
 *     on inner native element
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { useEditFormInputs, resetGlobalEditFormInputs } from '../../../../src/composables/useEditFormInputs';

beforeEach(() => {
    resetGlobalEditFormInputs();
});

function makeInput(schema: any) {
    return { schema, getKey: () => schema.key, getType: () => schema.type };
}

describe('getInputProps — 3-tier schema separation', () => {
    it('returns empty object for null/undefined input', () => {
        const api = useEditFormInputs({});
        expect(api.getInputProps(null)).toEqual({});
        expect(api.getInputProps(undefined)).toEqual({});
        expect(api.getInputProps({})).toEqual({});
    });

    describe('Tier 1: top-level universal keys', () => {
        it('spreads universal keys as props', () => {
            const api = useEditFormInputs({});
            const input = makeInput({
                type: 'text',
                key: 'title',
                label: 'Title',
                value: 'foo',
                placeholder: 'Enter title',
                disabled: true,
                required: true,
                helpText: 'Help me',
                class: 'my-class',
                style: 'color:red',
                name: 'title-field',
            });
            const props = api.getInputProps(input);

            expect(props.type).toBe('text');
            expect(props.placeholder).toBe('Enter title');
            expect(props.disabled).toBe(true);
            expect(props.required).toBe(true);
            expect(props.helpText).toBe('Help me');
            expect(props.class).toBe('my-class');
            expect(props.style).toBe('color:red');
            expect(props.name).toBe('title-field');
        });

        it('preserves items at top-level (universal for select-like inputs)', () => {
            const api = useEditFormInputs({});
            const input = makeInput({
                type: 'select',
                key: 'status',
                items: { pending: 'Pending', published: 'Published' },
            });
            const props = api.getInputProps(input);
            expect(props.items).toEqual({ pending: 'Pending', published: 'Published' });
        });

        it('does NOT include type/key/label as plain props beyond standard handling', () => {
            const api = useEditFormInputs({});
            const input = makeInput({ type: 'number', key: 'gap', label: 'Gap' });
            const props = api.getInputProps(input);
            // type IS a prop (set explicitly); key/label are not generic props
            expect(props.type).toBe('number');
            // key and label are surfaced via input.getKey()/getLabel(), not via props
        });
    });

    describe('Tier 2: schema.options.* unwrapping', () => {
        it('spreads options.* as camelCased props', () => {
            const api = useEditFormInputs({});
            const input = makeInput({
                type: 'number',
                key: 'gap',
                options: { min: 0, max: 100, step: 5 },
            });
            const props = api.getInputProps(input);
            expect(props.min).toBe(0);
            expect(props.max).toBe(100);
            expect(props.step).toBe(5);
        });

        it('converts snake_case option keys to camelCase', () => {
            const api = useEditFormInputs({});
            const input = makeInput({
                type: 'image',
                key: 'logo',
                options: {
                    upload_url: '/api/upload',
                    max_size: 2048,
                    multi_lang: true,
                },
            });
            const props = api.getInputProps(input);
            expect(props.uploadUrl).toBe('/api/upload');
            expect(props.maxSize).toBe(2048);
            expect(props.multiLang).toBe(true);
            // snake_case originals should NOT appear
            expect(props.upload_url).toBeUndefined();
            expect(props.max_size).toBeUndefined();
            expect(props.multi_lang).toBeUndefined();
        });

        it('handles plugin-specific options (canSelectLanguage, theme, height)', () => {
            const api = useEditFormInputs({});
            const input = makeInput({
                type: 'code',
                key: 'style',
                options: {
                    canSelectLanguage: false,
                    theme: 'dracula',
                    height: 400,
                    readOnly: true,
                },
            });
            const props = api.getInputProps(input);
            expect(props.canSelectLanguage).toBe(false);
            expect(props.theme).toBe('dracula');
            expect(props.height).toBe(400);
            expect(props.readOnly).toBe(true);
        });

        it('does NOT spread options as a single object-prop', () => {
            const api = useEditFormInputs({});
            const input = makeInput({
                type: 'number',
                key: 'gap',
                options: { min: 0, max: 100 },
            });
            const props = api.getInputProps(input);
            // options object itself MUST NOT be a prop — it's been unwrapped
            expect(props.options).toBeUndefined();
        });

        it('does nothing when options is missing', () => {
            const api = useEditFormInputs({});
            const input = makeInput({ type: 'text', key: 'name' });
            const props = api.getInputProps(input);
            expect(props.options).toBeUndefined();
        });

        it('does nothing when options is array (treats as schema-malformed, ignored)', () => {
            const api = useEditFormInputs({});
            const input = makeInput({
                type: 'select',
                key: 'x',
                options: [{ value: 'a' }, { value: 'b' }],
            });
            const props = api.getInputProps(input);
            // Array form: not unwrapped (it'd produce numeric keys 0,1,…)
            expect(props.min).toBeUndefined();
        });
    });

    describe('Tier 3: top-level NON-universal keys are IGNORED', () => {
        it('does NOT spread top-level min/max/step (must be in options)', () => {
            const api = useEditFormInputs({});
            const input = makeInput({
                type: 'number',
                key: 'gap',
                min: 0,        // wrong placement — should be ignored
                max: 100,      // wrong placement — should be ignored
                step: 5,       // wrong placement — should be ignored
            });
            const props = api.getInputProps(input);
            expect(props.min).toBeUndefined();
            expect(props.max).toBeUndefined();
            expect(props.step).toBeUndefined();
        });

        // `multiple` and `clearable` - universal top-level keys (see
        // useEditFormInputs.ts:520). Without them a select with `clearable` silently became
        // a plain one, and `SelectInput` picked the adapter by those very flags - that is,
        // a **different component** was rendered.
        // `searchable` did not become universal and is still not passed through.
        it('spreads multiple/clearable, but not searchable', () => {
            const api = useEditFormInputs({});
            const input = makeInput({
                type: 'select',
                key: 'tags',
                multiple: true,
                searchable: true,
                clearable: true,
            });
            const props = api.getInputProps(input);
            expect(props.multiple).toBe(true);
            expect(props.clearable).toBe(true);
            expect(props.searchable).toBeUndefined();
        });

        it('does NOT spread top-level variant/size/icon (button)', () => {
            const api = useEditFormInputs({});
            const input = makeInput({
                type: 'button',
                key: 'submit',
                variant: 'primary',
                size: 'lg',
                icon: 'check',
            });
            const props = api.getInputProps(input);
            expect(props.variant).toBeUndefined();
            expect(props.size).toBeUndefined();
            expect(props.icon).toBeUndefined();
        });

        it('does NOT spread top-level height/theme/canSelectLanguage (code-editor)', () => {
            const api = useEditFormInputs({});
            const input = makeInput({
                type: 'code',
                key: 'src',
                height: 500,
                theme: 'monokai',
                canSelectLanguage: true,
            });
            const props = api.getInputProps(input);
            expect(props.height).toBeUndefined();
            expect(props.theme).toBeUndefined();
            expect(props.canSelectLanguage).toBeUndefined();
        });
    });

    describe('Tier 4: schema.props passthrough as htmlAttrs', () => {
        it('passes schema.props as htmlAttrs object (NOT spread)', () => {
            const api = useEditFormInputs({});
            const input = makeInput({
                type: 'text',
                key: 'name',
                props: { 'data-test': 'name-input', 'aria-label': 'Name', tabindex: 0 },
            });
            const props = api.getInputProps(input);
            expect(props.htmlAttrs).toEqual({
                'data-test': 'name-input',
                'aria-label': 'Name',
                tabindex: 0,
            });
            // Must NOT be flattened/spread:
            expect(props['data-test']).toBeUndefined();
            expect(props['aria-label']).toBeUndefined();
            expect(props.tabindex).toBeUndefined();
        });

        it('omits htmlAttrs when schema.props is missing', () => {
            const api = useEditFormInputs({});
            const input = makeInput({ type: 'text', key: 'name' });
            const props = api.getInputProps(input);
            expect(props.htmlAttrs).toBeUndefined();
        });
    });

    describe('Tier 5: priority — universal top-level beats options.*', () => {
        it('top-level placeholder wins over options.placeholder', () => {
            const api = useEditFormInputs({});
            const input = makeInput({
                type: 'text',
                key: 'name',
                placeholder: 'Top-level',
                options: { placeholder: 'Nested' },
            });
            const props = api.getInputProps(input);
            expect(props.placeholder).toBe('Top-level');
        });
    });

    describe('Tier 6: combined real-world schemas', () => {
        it('handles a typical select schema', () => {
            const api = useEditFormInputs({});
            const input = makeInput({
                type: 'select',
                key: 'status',
                label: 'Status',
                items: { active: 'Active', inactive: 'Inactive' },
                value: 'active',
                options: { multiple: false, clearable: true },
            });
            const props = api.getInputProps(input);
            // `type` in the schema is the FIELD KIND ('select'), not the HTML type: passing
            // it on as the `type` prop leaked it into the markup (in the switch
            // fallback <input type="checkbox"> turned into
            // <input type="switch"> - an invalid type, so the browser rendered a
            // text field).
            expect(props.type).toBeUndefined();
            expect(props.items).toEqual({ active: 'Active', inactive: 'Inactive' });
            expect(props.value).toBe('active');
            expect(props.multiple).toBe(false);
            expect(props.clearable).toBe(true);
        });

        it('handles a code-editor schema with canSelectLanguage:false', () => {
            const api = useEditFormInputs({});
            const input = makeInput({
                type: 'code',
                key: 'style',
                label: 'Custom CSS',
                value: '',
                options: {
                    canSelectLanguage: false,
                    language: 'css',
                    height: 300,
                    readOnly: false,
                },
            });
            const props = api.getInputProps(input);
            expect(props.canSelectLanguage).toBe(false);
            expect(props.language).toBe('css');
            expect(props.height).toBe(300);
            expect(props.readOnly).toBe(false);
        });

        it('handles a number schema with min/max/step in options', () => {
            const api = useEditFormInputs({});
            const input = makeInput({
                type: 'number',
                key: 'gap',
                label: 'Gap',
                value: 16,
                options: { min: 0, max: 80, step: 4, spin: true },
            });
            const props = api.getInputProps(input);
            expect(props.value).toBe(16);
            expect(props.min).toBe(0);
            expect(props.max).toBe(80);
            expect(props.step).toBe(4);
            expect(props.spin).toBe(true);
        });
    });
});

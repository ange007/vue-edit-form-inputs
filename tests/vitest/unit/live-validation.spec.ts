// @vitest-environment jsdom
/**
 * Live validation, gated display (ARCH-1 + UX-1).
 *
 * Validation ALWAYS runs (debounced on change, immediate on blur) so `errors`, `isValid` and
 * `fieldMeta.valid` tell the truth; what the user SEES is decided by `visibleErrors`:
 * an error shows when its field was touched (blur / validate() / submit()), the server reported
 * it, or `validation.showErrors` is 'always'; once shown it stays until fixed.
 */
import { mount } from '@vue/test-utils';
import { describe, it, expect, afterEach, vi } from 'vitest';
import EditFormInputs from '../../../src/components/EditFormInputs.vue';
import { ref } from 'vue';
import { createValidationEngine } from '../../../src/core/ValidationEngine';
import { createValidationController } from '../../../src/composables/internal/validationController';

const DEBOUNCE = 300;

let mounted: any[] = [];

afterEach(() => {
  mounted.forEach(w => w.unmount());
  mounted = [];
  vi.useRealTimers();
  vi.restoreAllMocks();
});

/** initialize() is async and the controls render a tick later. Real timers only. */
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

const control = (wrapper: any, key: string) => wrapper.find(`input[id^="input_${key}_"]`);
const feedback = (wrapper: any) => wrapper.findAll('.efi-feedback').map((n: any) => n.text());
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

const EMAIL: any[] = [{ type: 'text', key: 'email', label: 'Email', validation: ['required', 'email'] }];
const PASSWORD: any[] = [
  { type: 'text', key: 'password', label: 'Password', validation: ['required'] },
  { type: 'text', key: 'password_confirmation', label: 'Repeat', validation: ['required', 'confirmed:password'] }
];

describe('live validation: validate always, show when touched', () => {
  it('shows no error while the first character of an invalid email is typed; shows it after blur', async () => {
    const wrapper = await mountForm(EMAIL, { email: '' });

    await control(wrapper, 'email').setValue('a');
    await wait(DEBOUNCE + 100);
    await settle(wrapper);

    // The debounced check ran and found the problem ...
    expect(wrapper.vm.errors.email).toEqual(['Please enter a valid email']);
    expect(wrapper.vm.isValid).toBe(false);
    // ... but it is not on screen yet.
    expect(feedback(wrapper)).toEqual([]);

    await control(wrapper, 'email').trigger('focusout');
    await settle(wrapper);

    expect(feedback(wrapper)).toEqual(['Please enter a valid email']);
  });

  it('a blur validates at once, without waiting for the debounce', async () => {
    const wrapper = await mountForm(EMAIL, { email: 'x' });

    await control(wrapper, 'email').trigger('focusout');
    await settle(wrapper);

    expect(feedback(wrapper)).toEqual(['Please enter a valid email']);
  });

  it('keeps an error that is already shown visible while typing, and drops it once fixed', async () => {
    const wrapper = await mountForm(EMAIL, { email: 'x' });

    await control(wrapper, 'email').trigger('focusout');
    await settle(wrapper);
    expect(feedback(wrapper)).toHaveLength(1);

    await control(wrapper, 'email').setValue('xy');
    await wait(DEBOUNCE + 100);
    await settle(wrapper);
    expect(feedback(wrapper)).toHaveLength(1);

    await control(wrapper, 'email').setValue('xy@example.com');
    await wait(DEBOUNCE + 100);
    await settle(wrapper);
    expect(feedback(wrapper)).toEqual([]);
    expect(wrapper.vm.isValid).toBe(true);
  });

  it('validate() shows every error', async () => {
    const wrapper = await mountForm(PASSWORD, { password: '', password_confirmation: '' });

    expect(feedback(wrapper)).toEqual([]);
    expect(wrapper.vm.isValid).toBe(false);

    await wrapper.vm.validate();
    await settle(wrapper);

    expect(feedback(wrapper)).toHaveLength(2);
  });

  it('an empty required form is invalid from the first render, and shows nothing', async () => {
    const wrapper = await mountForm(PASSWORD, {});

    expect(wrapper.vm.isValid).toBe(false);
    expect(Object.keys(wrapper.vm.errors).sort()).toEqual(['password', 'password_confirmation']);
    expect(feedback(wrapper)).toEqual([]);
  });

  it("validation.showErrors: 'always' shows the errors of an existing record at once", async () => {
    const wrapper = await mountForm(EMAIL, { email: 'broken' }, { validation: { showErrors: 'always' } });

    expect(feedback(wrapper)).toEqual(['Please enter a valid email']);
  });

  it('a server error shows without a blur', async () => {
    const wrapper = await mountForm(EMAIL, { email: 'a@b.co' }, { errors: { email: ['Taken'] } });

    expect(feedback(wrapper)).toEqual(['Taken']);
  });
});

describe('live validation: reset, record change, dependents, hidden fields', () => {
  it('reset() during a pending check leaves no errors', async () => {
    const wrapper = await mountForm(EMAIL, { email: 'ok@example.com' });

    await control(wrapper, 'email').setValue('bad');
    // the check is waiting on its debounce timer
    wrapper.vm.reset();
    await wait(DEBOUNCE + 100);
    await settle(wrapper);

    expect(wrapper.vm.errors).toEqual({});
    expect(feedback(wrapper)).toEqual([]);
    expect(wrapper.vm.isValid).toBe(true);
  });

  it('changing password clears the error on password_confirmation', async () => {
    const wrapper = await mountForm(PASSWORD, { password: 'one', password_confirmation: 'two' });

    await wrapper.vm.validate();
    await settle(wrapper);
    expect(wrapper.vm.errors.password_confirmation).toBeDefined();
    expect(feedback(wrapper)).toHaveLength(1);

    await control(wrapper, 'password').setValue('two');
    await wait(DEBOUNCE + 100);
    await settle(wrapper);

    expect(wrapper.vm.errors.password_confirmation).toBeUndefined();
    expect(feedback(wrapper)).toEqual([]);
  });

  it('changing the record without reset() leaves a clean form', async () => {
    const wrapper = await mountForm(EMAIL, { email: 'broken' });

    await control(wrapper, 'email').trigger('focusout');
    await settle(wrapper);
    expect(feedback(wrapper)).toHaveLength(1);

    // A re-used modal opens the next record: valid, then invalid, never red before a touch.
    await wrapper.setProps({ modelValue: { email: 'next@example.com' } });
    await settle(wrapper);
    expect(feedback(wrapper)).toEqual([]);
    expect(wrapper.vm.isValid).toBe(true);
    expect(wrapper.vm.fieldMeta.email.touched).toBe(false);

    await wrapper.setProps({ modelValue: { email: 'also broken' } });
    await settle(wrapper);
    expect(feedback(wrapper)).toEqual([]);
    expect(wrapper.vm.isValid).toBe(false);
  });

  it('a field that becomes hidden loses its error; one that becomes visible is validated', async () => {
    const schema: any[] = [
      { type: 'text', key: 'kind', label: 'Kind' },
      { type: 'text', key: 'detail', label: 'Detail', validation: ['required'], visible: { kind: 'other' } }
    ];
    const wrapper = await mountForm(schema, { kind: 'other', detail: '' });

    expect(wrapper.vm.errors.detail).toBeDefined();

    await control(wrapper, 'kind').setValue('plain');
    await wait(DEBOUNCE + 100);
    await settle(wrapper);
    expect(wrapper.vm.errors.detail).toBeUndefined();
    expect(wrapper.vm.isValid).toBe(true);

    await control(wrapper, 'kind').setValue('other');
    await wait(DEBOUNCE + 100);
    await settle(wrapper);
    expect(wrapper.vm.errors.detail).toBeDefined();
  });
});

describe('live validation: a keystroke is one field validation', () => {
  it('runs the engine for one field, not the whole form', async () => {
    const validateInput = vi.spyOn(Object.getPrototypeOf(createValidationEngine()), 'validateInput');
    const validateForm = vi.spyOn(Object.getPrototypeOf(createValidationEngine()), 'validateForm');
    const schema: any[] = [
      { type: 'text', key: 'a', label: 'A', validation: ['minLength:2'] },
      { type: 'text', key: 'b', label: 'B', validation: ['minLength:2'] },
      { type: 'text', key: 'c', label: 'C', validation: ['minLength:2'] }
    ];
    const wrapper = await mountForm(schema, { a: 'aa', b: 'bb', c: 'cc' });

    validateInput.mockClear();
    validateForm.mockClear();

    for (const v of ['aaa', 'aaaa', 'aaaaa']) {
      await control(wrapper, 'a').setValue(v);
    }

    await wait(DEBOUNCE + 100);
    await settle(wrapper);

    expect(validateForm).not.toHaveBeenCalled();
    expect(validateInput).toHaveBeenCalledTimes(1);
  });
});

describe('live validation: cancelPending() (reset / destroy)', () => {
  it('drops an answer the engine is still computing', async () => {
    let finish: (r: any) => void = () => {};
    const engine = {
      validateInput: () =>
        new Promise(resolve => {
          finish = resolve;
        }),
      validateForm: vi.fn()
    };
    const input = { getKey: () => 'email', getOption: () => undefined, hasCondition: () => false };
    const setFieldErrors = vi.fn();
    const validation = createValidationController({
      formStore: {
        findInput: () => input,
        getInputs: () => [input],
        getData: () => ({ email: 'bad' }),
        getDataValue: () => 'bad',
        getErrors: () => ({}),
        setFieldErrors
      },
      validationEngine: engine,
      logger: { warn: vi.fn(), info: vi.fn() },
      mergedOptions: { validation: { enabled: true } },
      isValidating: ref(false),
      handleError: vi.fn()
    });

    const pending = validation.validateField('email');

    validation.cancelPending();
    finish({ valid: false, errors: ['late'] });
    await pending;

    expect(setFieldErrors).not.toHaveBeenCalled();
  });

  it('clears the debounce timers', async () => {
    vi.useFakeTimers();

    const engine = { validateInput: vi.fn().mockResolvedValue({ valid: true, errors: [] }), validateForm: vi.fn() };
    const input = { getKey: () => 'email', getOption: () => undefined, hasCondition: () => false };
    const validation = createValidationController({
      formStore: {
        findInput: () => input,
        getInputs: () => [input],
        getData: () => ({}),
        getDataValue: () => undefined,
        getErrors: () => ({}),
        setFieldErrors: vi.fn()
      },
      validationEngine: engine,
      logger: { warn: vi.fn(), info: vi.fn() },
      mergedOptions: { validation: { enabled: true, debounceDelay: DEBOUNCE } },
      isValidating: ref(false),
      handleError: vi.fn()
    });

    validation.scheduleFieldValidation('email');
    validation.cancelPending();
    await vi.advanceTimersByTimeAsync(DEBOUNCE * 2);

    expect(engine.validateInput).not.toHaveBeenCalled();
  });
});

describe('structure-level errors (UX-4)', () => {
  const LIST: any[] = [
    {
      type: 'list',
      key: 'rows',
      label: 'Rows',
      rules: 'array|min:2',
      inputs: [{ type: 'text', key: 'cell', label: 'Cell' }]
    }
  ];

  it('array|min:2 with one row shows exactly one visible error after submit, tied to the structure', async () => {
    const wrapper = await mountForm(LIST, { rows: [{ cell: 'a' }] });

    expect(wrapper.vm.errors.rows).toBeDefined();
    expect(feedback(wrapper)).toEqual([]);

    expect(await wrapper.vm.submit()).toBe(false);
    await settle(wrapper);

    expect(feedback(wrapper)).toHaveLength(1);
    const block = wrapper.find('.efi-feedback');
    const group = wrapper.find('[role="group"]');

    expect(block.attributes('id')).toMatch(/-error$/);
    expect(group.attributes('aria-describedby')).toBe(block.attributes('id'));
    expect(group.attributes('aria-invalid')).toBe('true');
  });

  it('a list with enough rows has no error and no group role', async () => {
    const wrapper = await mountForm(LIST, { rows: [{ cell: 'a' }, { cell: 'b' }] });

    await wrapper.vm.submit();
    await settle(wrapper);

    expect(feedback(wrapper)).toEqual([]);
    expect(wrapper.find('[role="group"]').exists()).toBe(false);
  });
});

describe('form languages reach nested fields (ARCH-8)', () => {
  const LANGS = [
    { value: 'en', text: 'English' },
    { value: 'uk', text: 'Ukrainian' },
    { value: 'ru', text: 'Russian' }
  ];

  it('a nested field with required:all reports the missing languages', async () => {
    const schema: any[] = [
      {
        type: 'section',
        key: 'box',
        label: 'Box',
        inputs: [
          {
            type: 'text',
            key: 'title',
            label: 'Title',
            multiLang: true,
            validation: [{ name: 'required', params: ['all'] }]
          }
        ]
      }
    ];
    const wrapper = await mountForm(schema, { title: { en: 'a', uk: 'b' } }, { isMultiLang: true, langList: LANGS });

    const result = await wrapper.vm.validate();
    await settle(wrapper);

    expect(result.valid).toBe(false);
    expect(result.errors.title).toEqual(['This field is required (RU)']);
    expect(feedback(wrapper)).toEqual(['This field is required (RU)']);
  });
});

describe('sibling conditions inside tabs (P13)', () => {
  const TABS: any[] = [
    { type: 'text', key: 'kind', label: 'Kind' },
    {
      type: 'tabs',
      key: 'tabs',
      tabs: [
        {
          key: 'general',
          label: 'General',
          inputs: [{ type: 'text', key: 'extra', label: 'Extra', visible: { kind: 'special' } }]
        }
      ]
    }
  ];
  const hidden = (wrapper: any) =>
    (control(wrapper, 'extra').element.closest('.form-input-wrapper') as HTMLElement).style.display === 'none';

  it('a field in a tab follows a field outside the tabs', async () => {
    // Structured mode: the tab's form holds only its own slice ({ general: { extra } }), not `kind`.
    const wrapper = await mountForm(
      TABS,
      { kind: 'special', general: { extra: '' } },
      { options: { isFlatten: false } }
    );

    expect(control(wrapper, 'extra').exists()).toBe(true);
    expect(hidden(wrapper)).toBe(false);

    await control(wrapper, 'kind').setValue('plain');
    await settle(wrapper);
    expect(hidden(wrapper)).toBe(true);

    await control(wrapper, 'kind').setValue('special');
    await settle(wrapper);
    expect(hidden(wrapper)).toBe(false);
  });

  it('a hidden field in a tab is not validated', async () => {
    const schema: any[] = [
      { type: 'text', key: 'kind', label: 'Kind' },
      {
        type: 'tabs',
        key: 'tabs',
        tabs: [
          {
            key: 'general',
            label: 'General',
            inputs: [
              { type: 'text', key: 'extra', label: 'Extra', validation: ['required'], visible: { kind: 'special' } }
            ]
          }
        ]
      }
    ];
    const wrapper = await mountForm(
      schema,
      { kind: 'plain', general: { extra: '' } },
      { options: { isFlatten: false } }
    );
    const result = await wrapper.vm.validate();

    expect(result.valid).toBe(true);
  });
});

<template>
  <component :is="mainTag || 'div'" v-bind="lockAttrs">
    <div v-if="isLoading" :class="sc('efi-loading')">
      <div :class="sc('efi-spinner')" role="status">
        <span :class="sc('efi-sr-only')">{{ t('efi.loading') }}</span>
      </div>
      <p :class="sc('efi-mt-2')">{{ t('efi.loading') }}</p>
    </div>

    <template v-else>
      <div v-if="resolvedIsMultiLang" :class="sc('efi-lang-selector-row efi-mb-2')">
        <label :for="langSelectId" :class="sc('efi-lang-selector-label')">{{ t('efi.contentLanguage') }}</label>
        <language-selector
          :id="langSelectId"
          :model-value="currentLang"
          :options="resolvedLangList"
          :aria-label="t('efi.contentLanguage')"
          position="top"
          size="md"
          :class="sc('efi-lang-selector-top')"
          @update:modelValue="onLanguageChange"
        />
      </div>

      <div
        v-for="(input, index) in inputs"
        v-show="isVisible(input)"
        :key="getInputKey(input, index) + '_' + index"
        class="form-input-wrapper"
        :data-field-key="input.getKey ? String(input.getKey()) || undefined : undefined"
        :data-input-type="input.getType ? input.getType() : 'unknown'"
        :data-is-structure="input.isStructure ? input.isStructure() : false"
        v-bind="structureAria(input, index)"
        @focusout="onFieldBlur(input, $event)"
      >
        <!-- Both branches bind only `@update:modelValue`: one listener per update. -->
        <template v-if="isStructureInput(input)">
          <field-slot v-if="fieldSlot(input)" :render="fieldSlot(input)" :scope="fieldSlotScope(input, index)" />
          <component
            :is="getRenderedComponent(input)"
            v-else
            :value="currentData"
            :input="input"
            :options="componentOptions"
            :all-form-data="currentData"
            :deep-level="deepLevel"
            :request-params="requestParams"
            :ui-adapter="uiAdapter"
            @update:modelValue="data => onInputBase(data)"
          />
          <!-- The structure's own error (a list below its min); its rows' fields show theirs in the nested forms. -->
          <div
            v-if="hasErrors(input)"
            :id="getInputKey(input, index, true) + '-error'"
            :class="sc('efi-feedback')"
            role="alert"
          >
            {{ getErrorMessage(input) }}
          </div>
        </template>

        <div v-else>
          <!-- The language switch shares a header row with the label, outside it: a button inside a label is not a label. -->
          <field-head v-if="input.getLabel && !isHiddenTypeInput(input)" :wrap="hasLangSwitch(input)">
            <label
              :for="getInputKey(input, index, true)"
              :class="sc('efi-label', hasLangSwitch(input) && 'efi-label--lang')"
            >
              {{ inputLabel(input) }}
              <template v-if="isRequiredInput(input)">
                <span class="efi-required" :title="t('efi.required')" aria-hidden="true">*</span>
                <span class="efi-visually-hidden">{{ t('efi.required') }}</span>
              </template>
              <field-slot
                v-if="appendSlot('label-append')"
                :render="appendSlot('label-append')"
                :scope="fieldSlotScope(input, index)"
              />
              <span
                v-if="isMultiLangInput(input) && !showLangSwitch"
                class="efi-lang-badge"
                :title="t('efi.multiLangField')"
                >{{ languageOf(input) }}</span
              >
            </label>
            <template #switch>
              <span
                role="group"
                :aria-label="t('efi.languageOf', [inputLabel(input)])"
                :class="sc('efi-lang-switch efi-btn-group efi-btn-group--sm')"
              >
                <button
                  v-for="lang in fieldLanguages(input)"
                  :key="lang"
                  type="button"
                  :data-lang="lang"
                  :class="
                    sc(
                      'efi-lang-switch__btn efi-btn efi-btn--sm efi-btn--outline-secondary',
                      languageOf(input) === lang && 'efi-active'
                    )
                  "
                  :aria-pressed="languageOf(input) === lang ? 'true' : 'false'"
                  :aria-label="languageStateLabel(input, lang)"
                  :title="languageStateLabel(input, lang)"
                  @click="onInputLanguageChange(lang, input)"
                >
                  {{ lang.toUpperCase() }}
                </button>
              </span>
            </template>
          </field-head>
          <field-slot v-if="fieldSlot(input)" :render="fieldSlot(input)" :scope="fieldSlotScope(input, index)" />
          <component
            :is="fieldComponent(input)"
            v-else
            :id="getInputKey(input, index, true)"
            :model-value="getInputData(input, index)"
            v-bind="fieldBindings(input, index)"
            :required="isRequiredInput(input)"
            :error-message="getErrorMessage(input)"
            @update:modelValue="value => onInput(value, input, index)"
            @update:currentLanguage="lang => onInputLanguageChange(lang, input)"
            @load-data="handleLoadData"
          />
          <small
            v-if="inputDescription(input)"
            :id="getInputKey(input, index, true) + '-help'"
            :class="sc('efi-help efi-description')"
            >{{ inputDescription(input) }}</small
          >
          <div
            v-if="hasErrors(input)"
            :id="getInputKey(input, index, true) + '-error'"
            :class="sc('efi-feedback')"
            role="alert"
          >
            {{ getErrorMessage(input) }}
          </div>
          <field-slot
            v-if="appendSlot('after-field')"
            :render="appendSlot('after-field')"
            :scope="fieldSlotScope(input, index)"
          />
        </div>
      </div>
      <!-- Server errors whose key no field renders (`rows.1.cell`) would be invisible without this. -->
      <div v-if="unassignedMessages.length > 0" :class="sc('efi-form-errors efi-feedback')" role="alert">
        <slot name="form-errors" :errors="unassignedErrors" :messages="unassignedMessages">
          <div v-for="message in unassignedMessages" :key="message">
            {{ message }}
          </div>
        </slot>
      </div>
    </template>
  </component>
</template>

<script lang="ts">
import { computed, defineComponent, h, toRaw, type Component, type FunctionalComponent, type VNode } from 'vue';
import { useEditFormShell } from '../composables/useEditFormShell';
import {
  EFI_COMPONENTS_KEY,
  EFI_CURRENT_LANG_KEY,
  EFI_FIELD_SLOTS_KEY,
  EFI_FORM_LOCK_KEY,
  EFI_FORM_PARENT_KEY,
  EFI_I18N_INJECTION_KEY,
  EFI_INSTALL_UI_ADAPTER_KEY,
  EFI_LANG_LIST_KEY,
  EFI_LANG_MODE_KEY,
  EFI_RULES_KEY,
  EFI_VALIDATION_OPTIONS_KEY
} from '../composables/injectionKeys';
import { SHELL_ADAPTER_KEY } from '../composables/useShellClasses';
import { isBootstrapAdapterName, shellClasses } from '../utils/shellClasses';
import { fieldDescribedBy } from '../utils/form/inputProps';
import type { FormLock, FormStateChild } from '../composables/internal/formStateController';
import { createAdapter } from '../adapters';
import { toAdapterKey } from '../adapters/components';
import { hasRequiredRule } from '../core/ruleParser';
import { buildFieldBindings, completeFieldProps, fieldSchema } from '../utils/fieldBindings';
import { adapterNameOf, isMultiLangForm, resolveLangMode } from '../utils/formSettings';
import { hiddenWithin } from '../utils/formVisibility';
import { describeSchemaProblems } from '../utils/schemaProblems';
import { resolveLocalizedText } from '../utils/localizedText';
import { isDev } from '../utils/env';
import { editFormInputsProps } from './editFormInputsProps';
import { inputComponents } from './inputComponents';
import { HiddenInput } from './inputs';

interface FormParent {
  registerChild(child: FormStateChild): () => void;
  getRoot(): Element | null;
  runAsDefaults(fn: () => void): void;
}

type SlotRender = (scope: unknown) => unknown;

// Annotated: the structures among them import this component, so an inferred type would be circular.
const INPUT_COMPONENTS: Record<string, Component> = inputComponents;
const BUILT_IN_INPUTS: Record<string, unknown>[] = [INPUT_COMPONENTS, { HiddenInput }];

// A schema array is reported once, whatever the number of forms rendering it.
const checkedSchemas = new WeakSet<unknown[]>();

// A host's field slot drawn in place of the control; functional, so the slot content gets no wrapper element.
const FieldSlot: FunctionalComponent<{ render: SlotRender; scope: unknown }> = props =>
  props.render(props.scope) as VNode;

FieldSlot.props = ['render', 'scope'];

// The label alone, or the label and the `switch` slot in an `.efi-field-head` row.
const FieldHead: FunctionalComponent<{ wrap: boolean }> = (props, { slots }) => {
  const label = slots.default ? slots.default() : [];

  if (!props.wrap) {
    return label.length === 1 ? label[0] : label;
  }

  return h('div', { class: 'efi-field-head' }, [...label, ...(slots.switch ? slots.switch() : [])]);
};

FieldHead.props = ['wrap'];

export default defineComponent({
  name: 'EditFormInputs',

  components: { FieldSlot, FieldHead, ...INPUT_COMPONENTS },

  inject: {
    hostAdapter: { from: EFI_INSTALL_UI_ADAPTER_KEY, default: null },
    inheritedShell: { from: SHELL_ADAPTER_KEY, default: null },
    inheritedLang: { from: EFI_CURRENT_LANG_KEY, default: null },
    inheritedLangList: { from: EFI_LANG_LIST_KEY, default: null },
    inheritedLangMode: { from: EFI_LANG_MODE_KEY, default: null },
    inheritedLock: { from: EFI_FORM_LOCK_KEY, default: null },
    inheritedSlots: { from: EFI_FIELD_SLOTS_KEY, default: null },
    inheritedComponents: { from: EFI_COMPONENTS_KEY, default: null },
    parentForm: { from: EFI_FORM_PARENT_KEY, default: null }
  },

  provide() {
    const lock = (): FormLock => this.lock;

    return {
      [EFI_I18N_INJECTION_KEY]: this.formI18n,
      [EFI_RULES_KEY]: this.formRules,
      [EFI_VALIDATION_OPTIONS_KEY]: this.validationOptions,
      [EFI_FIELD_SLOTS_KEY]: this.allSlots,
      [EFI_COMPONENTS_KEY]: this.namedComponents,
      [SHELL_ADAPTER_KEY]: computed(() => this.shellAdapterName),
      // Writable: a nested form's language selector sets this form's language.
      [EFI_CURRENT_LANG_KEY]: computed({
        get: () => this.currentLang,
        set: (lang: string) => {
          this.currentLang = lang;
        }
      }),
      [EFI_LANG_LIST_KEY]: computed(() => this.formLangList),
      [EFI_LANG_MODE_KEY]: computed(() => this.langMode),
      // Getters, not a ref: an options-API `inject` then reads plain booleans, and a render still tracks them.
      [EFI_FORM_LOCK_KEY]: {
        get disabled() {
          return lock().disabled;
        },
        get readonly() {
          return lock().readonly;
        },
        get busy() {
          return lock().busy;
        }
      },
      [EFI_FORM_PARENT_KEY]: {
        registerChild: this.registerChild,
        getRoot: (): Element | null => this.$el || null,
        runAsDefaults: this.runAsDefaults
      }
    };
  },

  props: {
    ...editFormInputsProps,
    /** Drop fields hidden by their `visible` condition from the emitted payload; the store keeps their values. */
    clearHidden: { type: Boolean, default: false }
  },

  // Declared, so a host's `@submit` is a component listener, not a native listener on the root.
  emits: ['update:modelValue', 'update:data', 'input', 'submit', 'invalid'],

  setup(props, ctx) {
    return useEditFormShell(props, ctx, INPUT_COMPONENTS);
  },

  data() {
    return {
      /** Options a field loaded for another one (`load-data`), by target key; replaced, never mutated. */
      dynamicOptions: {} as Record<string, any[]>,
      unregisterFromParent: null as null | (() => void)
    };
  },

  computed: {
    /** Inherits the language (and its selector) of an outer form. */
    isNestedForm(): boolean {
      return this.inheritedLang !== null;
    },

    adapterSource(): unknown {
      return this.uiAdapter || this.hostAdapter || 'native';
    },

    /** The field adapters are looked up by it ('bootstrap-vue3' -> 'bootstrap3'). */
    adapterName(): string {
      return adapterNameOf(this.adapterSource);
    },

    resolvedAdapter(): unknown {
      const source = this.adapterSource;

      if (typeof source === 'string' && source) {
        return createAdapter(source);
      }

      // An adapter object is taken as is: rebuilding it by name would drop a custom implementation.
      if (source && typeof source === 'object') {
        return source;
      }

      return createAdapter('native');
    },

    /** A nested form given no adapter of its own (a form in a List row) keeps the outer form's shell. */
    shellAdapterName(): string {
      if (this.uiAdapter || this.hostAdapter) {
        return this.adapterName;
      }

      return (this.inheritedShell as string | null) || this.adapterName;
    },

    isBootstrapShell(): boolean {
      return isBootstrapAdapterName(this.shellAdapterName);
    },

    lock(): FormLock {
      const inherited = this.inheritedLock as Partial<FormLock> | null;

      return {
        disabled: !!this.disabled || !!(inherited && inherited.disabled),
        readonly: !!this.readonly || !!(inherited && inherited.readonly),
        busy: !!this.busy || !!(inherited && inherited.busy)
      };
    },

    /** The root's classes and aria: the adapter class (the style tokens follow the host framework) and the lock state. */
    lockAttrs(): Record<string, unknown> {
      const lock = this.formLock;
      const classes = ['disabled', 'readonly', 'busy'].filter(flag => lock[flag]).map(flag => 'efi-form--' + flag);
      const adapter = toAdapterKey(this.shellAdapterName);

      if (adapter !== 'native') {
        classes.unshift('efi-adapter-' + adapter);
      }

      if (classes.length === 0) {
        return {};
      }

      return lock.busy ? { class: classes, 'aria-busy': 'true' } : { class: classes };
    },

    /** The merged options: the engine's, the `options` prop, the top-level props. */
    componentOptions(): Record<string, any> {
      const top: Record<string, any> = {};

      if (this.isFlatten !== undefined) {
        top.isFlatten = this.isFlatten;
      }

      if (typeof this.isMultiLang === 'boolean') {
        top.isMultiLang = this.isMultiLang || !!(this.options && this.options.isMultiLang);
      }

      if (Array.isArray(this.langList)) {
        top.langList = this.langList;
      }

      // Without a `locale` the components follow the form's i18n locale (the content language when that is unset).
      const locale = this.locale || (this.options && this.options.locale) || this.formI18n.locale.value;

      if (locale) {
        top.locale = locale;
      }

      return { ...(this.engineComponentOptions ?? {}), ...(this.options ?? {}), ...top };
    },

    resolvedIsMultiLang(): boolean {
      return isMultiLangForm(this.$props, this.isNestedForm);
    },

    resolvedLangList(): any[] {
      if (Array.isArray(this.langList) && this.langList.length) {
        return this.langList;
      }

      if (this.options && Array.isArray(this.options.langList) && this.options.langList.length) {
        return this.options.langList;
      }

      return [
        { value: 'en', text: 'English' },
        { value: 'uk', text: 'Українська' }
      ];
    },

    /** This form's languages when it is multilingual or was given a list (a nested form: its parent's); a plain form is not held to en/uk. */
    formLangList(): any[] | null {
      if (this.inheritedLangList) {
        return this.inheritedLangList as any[];
      }

      const explicit =
        (Array.isArray(this.langList) && this.langList.length > 0) ||
        !!(this.options && Array.isArray(this.options.langList) && this.options.langList.length > 0);

      return explicit || this.resolvedIsMultiLang ? this.resolvedLangList : null;
    },

    /** The language codes the fields' props and `required:all` get. */
    formLangCodes(): string[] {
      return (this.formLangList || []).map(l => (l && typeof l === 'object' ? l.value : l)).filter(Boolean);
    },

    langMode(): 'form' | 'field' | 'section' {
      return resolveLangMode(this.resolvedIsMultiLang, this.inheritedLangMode);
    },

    /** The per-field switch is for an ordinary form, unless `options.languageSwitch: false` asks for the badge. */
    showLangSwitch(): boolean {
      return this.langMode === 'field' && !(this.options && this.options.languageSwitch === false);
    },

    /** The form draws the language selector, so the controls draw none of their own. */
    formSelectsLanguage(): boolean {
      return this.isMultiLang === true || (this.options && this.options.isMultiLang === true) || this.isNestedForm;
    },

    langSelectId(): string {
      return this.formUid + '-content-lang';
    },

    flattenMode(): boolean {
      if (this.isFlatten !== undefined) {
        return this.isFlatten;
      }

      return this.options?.isFlatten !== undefined ? this.options.isFlatten : true;
    },

    incomingData(): unknown {
      return this.modelValue !== null && this.modelValue !== undefined ? this.modelValue : this.value;
    }
  },

  watch: {
    '$props.locale'(locale: string) {
      if (this.ownsI18n && locale) {
        this.formI18n.setLocale(locale);
      }
    },

    '$props.messages': {
      handler(messages: Record<string, any>) {
        if (!this.ownsI18n || !messages || typeof messages !== 'object') {
          return;
        }

        for (const [locale, msgs] of Object.entries(messages)) {
          if (msgs && typeof msgs === 'object') {
            this.formI18n.addMessages(locale, msgs);
          }
        }
      },
      deep: true
    },

    // A nested form follows the outer form's language selector, and its own selector moves the outer one.
    inheritedLang: {
      handler(lang: string | null) {
        if (lang && this.currentLang !== lang) {
          this.currentLang = lang;
        }
      },
      immediate: true
    },

    currentLang: [
      function (this: any, lang: string) {
        if (lang && this.isNestedForm && this.inheritedLang !== lang) {
          this.inheritedLang = lang;
        }
      },
      {
        // Without a `locale` prop the form's i18n follows the content language.
        handler(this: any, lang: string) {
          if (this.ownsI18n && !this.locale && lang && this.formI18n.locale.value !== lang) {
            this.formI18n.setLocale(lang);
          }
        },
        immediate: true
      }
    ],

    flattenMode: {
      handler(flatten: boolean) {
        this.setFlattenMode(flatten);
      },
      immediate: true
    },

    '$props.schema': [
      { handler: 'reportSchemaProblems', immediate: true },
      {
        handler(this: any, schema: unknown) {
          if (Array.isArray(schema) && schema.length > 0) {
            this.updateSchema(schema);
          }
        },
        deep: true
      }
    ],

    incomingData: {
      handler(data: Record<string, any>) {
        if (data) {
          this.syncData(data, { replace: this.options?.replaceOnSync === true });
        }
      },
      deep: true
    },

    // Server (422) errors render under their fields next to the client errors; an empty prop clears them.
    '$props.errors': {
      handler(errors: Record<string, any>) {
        if (errors && Object.keys(errors).length > 0) {
          this.setExternalErrors(errors);
        } else {
          this.clearExternalErrors();
        }
      },
      deep: true,
      immediate: true
    }
  },

  created() {
    const parent = this.parentForm as FormParent | null;

    // The parent's validate/reset/setErrors/fieldMeta cover this form's fields too.
    if (parent) {
      this.setDefaultsParent(parent);
      this.unregisterFromParent = parent.registerChild(
        this.asChild(() => hiddenWithin(this.$el || null, parent.getRoot()))
      );
    }
  },

  beforeUnmount() {
    if (this.unregisterFromParent) {
      this.unregisterFromParent();
    }
  },

  methods: {
    sc(...values: Parameters<typeof shellClasses>[1][]): string[] {
      return shellClasses(this.isBootstrapShell, ...values);
    },

    /** Field slots of this form and of the forms above it: a nested form renders the slots of the host's outer form. */
    allSlots(): Record<string, any> {
      const inherited = this.inheritedSlots as (() => Record<string, any>) | null;

      return Object.assign({}, inherited ? inherited() : {}, this.$slots);
    },

    namedComponents(): Record<string, any> {
      const inherited = this.inheritedComponents as (() => Record<string, any>) | null;

      return Object.assign({}, inherited ? inherited() : {}, this.components || {});
    },

    /** Reports, in dev, a schema that cannot render as written (console, not the Logger: it must reach the developer). */
    reportSchemaProblems(schema: unknown): void {
      const raw = toRaw(schema);

      if (!this.ownsI18n || !isDev() || !Array.isArray(raw) || checkedSchemas.has(raw)) {
        return;
      }

      checkedSchemas.add(raw);

      const problems = describeSchemaProblems(this.checkSchema(raw));

      if (problems) {
        console.warn(problems);
      }
    },

    /**
     * Leaving a plain field marks it touched and validates it at once. A focus move inside the field (a combobox to its
     * option, an input to its show-password button) is not leaving it; with no relatedTarget (a click on an element
     * that takes no focus, as a popup row) the next tick tells where the focus went.
     */
    onFieldBlur(input: any, event: FocusEvent): void {
      if (!input || !input.getKey || this.isStructureInput(input)) {
        return;
      }

      const touch = () => this.blurField(String(input.getKey()));
      const wrapper = event && (event.currentTarget as Element | null);
      const next = event && (event.relatedTarget as Node | null);

      if (!wrapper || typeof wrapper.contains !== 'function') {
        touch();

        return;
      }

      if (next) {
        if (!wrapper.contains(next)) {
          touch();
        }

        return;
      }

      this.$nextTick(() => {
        if (!wrapper.contains(document.activeElement)) {
          touch();
        }
      });
    },

    /** A structure with an error of its own is a group pointing at its message; other wrappers get no attributes. */
    structureAria(input: any, index: number): Record<string, string> {
      if (!input || !this.isStructureInput(input) || !this.hasErrors(input)) {
        return {};
      }

      return {
        role: 'group',
        'aria-invalid': 'true',
        'aria-describedby': this.getInputKey(input, index, true) + '-error'
      };
    },

    /** A `hidden` input has no visible control, so no visible label either. */
    isHiddenTypeInput(input: any): boolean {
      return !!input && typeof input.getType === 'function' && input.getType() === 'hidden';
    },

    /** The `required` flag or condition, or (server-driven) a `required` rule in `rules` or `validation`. */
    isRequiredInput(input: any): boolean {
      if (!input) {
        return false;
      }

      if (this.isFieldRequired(input)) {
        return true;
      }

      let rules = null;

      if (input.getOption) {
        rules = input.getOption('rules');
      } else if (input.toObject) {
        rules = input.toObject().rules;
      }

      if (input.getValidationRules && hasRequiredRule(input.getValidationRules())) {
        return true;
      }

      // The rule parser owns the Laravel grammar, so the star and the validation agree on "required".
      return hasRequiredRule(rules);
    },

    inputDescription(input: any): string {
      if (!input) {
        return '';
      }

      if (input.getOption) {
        const description = input.getOption('description');

        if (description) {
          return this.localizedText(description);
        }
      }

      if (input.toObject) {
        const schema = input.toObject();

        if (schema && schema.description) {
          return this.localizedText(schema.description);
        }
      }

      return '';
    },

    /** A per-language text: the UI locale first, then the content language, 'en', the first key. */
    localizedText(value: unknown): any {
      return resolveLocalizedText(value, this.formI18n.locale.value, this.currentLang);
    },

    /** DefaultInput.getLabel() knows plain strings only: a language map is read from the schema. */
    inputLabel(input: any): string {
      if (!input || !input.getLabel) {
        return '';
      }

      const raw = fieldSchema(input).label;

      return raw && typeof raw === 'object' ? this.localizedText(raw) : input.getLabel();
    },

    hasLangSwitch(input: any): boolean {
      return this.showLangSwitch && this.isMultiLangInput(input);
    },

    /** "UK - empty" / "EN - filled". */
    languageStateLabel(input: any, lang: string): string {
      const state = this.isLanguageFilled(input, lang) ? this.t('efi.langFilled') : this.t('efi.langEmpty');

      return `${String(lang).toUpperCase()} - ${state}`;
    },

    /** A host slot that adds to a field without drawing it (`label-append`, `after-field`). */
    appendSlot(name: string): SlotRender | null {
      return this.allSlots()[name] || null;
    },

    /** The host slot that draws this field: `#field-<key>`, then `#field-<type>`. */
    fieldSlot(input: any): SlotRender | null {
      const all = this.allSlots();
      const key = input && input.getKey ? String(input.getKey()) : '';
      const type = input && input.getType ? String(input.getType()) : '';

      return (key && all['field-' + key]) || (type && all['field-' + type]) || null;
    },

    /** A field slot's scope; `update(value)` takes the path of a typed change (model, validation, events). */
    fieldSlotScope(input: any, index: number): Record<string, unknown> {
      const key = input && input.getKey ? input.getKey() : '';
      const structure = this.isStructureInput(input);
      const bound = structure ? {} : this.getInputPropsWithDynamic(input);
      const id = this.getInputKey(input, index, true);

      return {
        field: fieldSchema(input),
        input,
        key,
        value: structure ? this.currentData : this.getInputData(input, index),
        update: structure ? (data: any) => this.onInputBase(data) : (value: any) => this.onInput(value, input, index),
        errors: (this.visibleErrors[key] || []).slice(),
        id,
        errorId: id + '-error',
        required: this.isRequiredInput(input),
        disabled: !!bound.disabled,
        readonly: !!bound.readonly
      };
    },

    /** A `custom` field draws `schema.component` (a component, or a name from `components` / the app). */
    fieldComponent(input: any): any {
      if (input && input.getType && input.getType() === 'custom') {
        const component = fieldSchema(input).component;
        // The schema is reactive: a component object must not be seen through its proxy.
        const raw = (value: any) => (value && typeof value === 'object' ? toRaw(value) : value);

        if (typeof component === 'string') {
          return raw(this.namedComponents()[component]) || component;
        }

        return raw(component);
      }

      return this.getRenderedComponent(input);
    },

    fieldBindings(input: any, index: number): Record<string, any> {
      const id = this.getInputKey(input, index, true);

      return buildFieldBindings(input, this.getInputPropsWithDynamic(input), {
        component: () => this.fieldComponent(input),
        builtIns: BUILT_IN_INPUTS,
        formProps: {
          input,
          deepLevel: this.deepLevel,
          requestParams: this.requestParams,
          uiAdapter: this.resolvedAdapter,
          adapter: this.getAdapterName(),
          errorId: id + '-error'
        },
        describedBy: fieldDescribedBy(id, { error: this.hasErrors(input), help: !!this.inputDescription(input) }),
        label: () => this.inputLabel(input)
      });
    },

    getInputPropsWithDynamic(input: any): Record<string, any> {
      return completeFieldProps(this.getInputProps(input), input, {
        loadedOptions: this.dynamicOptions,
        formOptions: this.options,
        httpGet: this.httpGet,
        currentLang: this.currentLang,
        locale: this.formI18n.locale.value,
        formSelectsLanguage: this.formSelectsLanguage
      });
    },

    /** `{ targetKey, options }`, or SelectSearchPlugin's `{ targetField, data }`. */
    handleLoadData(payload: any): void {
      const key = payload.targetKey || payload.targetField;

      if (key) {
        this.dynamicOptions = { ...this.dynamicOptions, [key]: payload.options || payload.data || [] };
      }
    }
  }
});
</script>

<style scoped>
.form-input-wrapper {
  margin-bottom: 1rem;
}
.form-input-wrapper:last-child {
  margin-bottom: 0;
}
/* #dc3545 has 4.33 contrast on white where WCAG needs 4.5, and the asterisk is the only visual cue of a required field. */
.efi-required {
  color: var(--efi-color-required, #b02a37);
  margin-inline-start: 2px;
  font-weight: 700;
  cursor: help;
}
/* Quiet by design: it tells the language being typed in without competing with the label. */
.efi-lang-badge {
  margin-inline-start: 6px;
  padding: 0 5px;
  border-radius: var(--efi-radius, 3px);
  cursor: help;
  font-size: 0.72em;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--efi-color-text, var(--efi-host-color-text, #4b5563));
  background: var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, #eef2f7));
  border: 1px solid var(--efi-color-border, var(--efi-host-color-border, #dde3ec));
  vertical-align: middle;
}
</style>

<style src="../styles/efi.scss" lang="scss"></style>

/**
 * Every provide/inject key of the library, defined once. They are plain strings on purpose: an
 * options-API `inject: { x: { from: '...' } }` and host code that injects by name resolve them the
 * same way as the composition API, and a Symbol would break both.
 */

/** Form-level validation rules and options shared with nested forms. */
export const EFI_RULES_KEY = 'efiRules';
export const EFI_VALIDATION_OPTIONS_KEY = 'efiValidationOptions';

/** Host field slots and named components, inherited by nested forms. */
export const EFI_FIELD_SLOTS_KEY = 'efiFieldSlots';
export const EFI_COMPONENTS_KEY = 'efiComponents';

/** Current language, language list and language mode ('form' | 'section') of the surrounding form. */
export const EFI_CURRENT_LANG_KEY = 'efiCurrentLang';
export const EFI_LANG_LIST_KEY = 'efiLangList';
export const EFI_LANG_MODE_KEY = 'efiLangMode';

/** Effective lock (disabled / readonly / busy) and the parent form state a structure or nested form joins. */
export const EFI_FORM_LOCK_KEY = 'efiFormLock';
export const EFI_FORM_PARENT_KEY = 'efiFormParent';

/** Shell (UI framework) adapter name the fields draw their wrapper classes for. */
export const EFI_SHELL_ADAPTER_KEY = 'efiShellAdapter';

/** The top-level form's i18n instance (UI strings and validation messages). */
export const EFI_I18N_INJECTION_KEY = 'efi-i18n';

/** A host-provided server-error adapter for every form (`app.provide('efiErrorAdapter', adapter)`); the `error-adapter` prop wins. */
export const EFI_ERROR_ADAPTER_KEY = 'efiErrorAdapter';

/** A host-provided plugin registry (`app.provide('pbPluginRegistry', registry)`). */
export const PB_PLUGIN_REGISTRY_KEY = 'pbPluginRegistry';

/** Provided by `install()`: the install options, the resolved UI adapter and the host's GET client. */
export const EFI_INSTALL_OPTIONS_KEY = 'vueEditFormInputsOptions';
export const EFI_INSTALL_UI_ADAPTER_KEY = 'vueEditFormInputsUIAdapter';
export const EFI_INSTALL_HTTP_GET_KEY = 'vueEditFormInputsHttpGet';

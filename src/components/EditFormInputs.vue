<template>
  <component :is="mainTag || 'div'">
    <div v-if="isLoading" class="text-center my-3">
      <div class="spinner-border" role="status">
        <span class="sr-only">{{ t('efi.loading') }}</span>
      </div>
      <p class="mt-2">{{ t('efi.loading') }}</p>
    </div>

    <template v-else>
      <language-selector
        v-if="resolvedIsMultiLang"
        :model-value="currentLang"
        :options="resolvedLangList"
        position="top"
        size="md"
        class="mb-2 efi-lang-selector-top"
        @update:modelValue="onLanguageChange"
      />

      <div
        v-for="(input, index) in inputs"
        v-show="isVisible(input)"
        :key="getInputKey(input, index) + '_' + index + '_' + currentLang"
        class="form-input-wrapper"
        :data-input-type="input.getType ? input.getType() : 'unknown'"
        :data-is-structure="input.isStructure ? input.isStructure() : false"
      >
        <component
          :is="getRenderedComponent(input)"
          v-if="isStructureInput(input)"
          :value="currentData"
          :input="input"
          :options="componentOptions"
          :all-form-data="currentData"
          :deep-level="deepLevel"
          :request-params="requestParams"
          :ui-adapter="uiAdapter"
          @input="(data) => onInputBase(data, input, index)"
          @update:modelValue="(data) => onInputBase(data, input, index)"
          @update:value="(data) => onInputBase(data, input, index)"
          @update:data="(data) => onInputBase(data, input, index)"
        />

        <div v-else>
          <label v-if="input.getLabel" :for="getInputKey(input, index, true)" class="form-label">
            {{ input.getLabel() }}
            <span
              v-if="input.hasOverridesBelow && input.hasOverridesBelow.length > 0"
              class="pb-override-badge"
              :title="t('efi.overriddenOn') + ' ' + input.hasOverridesBelow.join(', ')"
            >●</span>
          </label>
          <component
            :is="getRenderedComponent(input)"
            :id="getInputKey(input, index, true)"
            :model-value="getInputData(input, index)"
            v-bind="getInputPropsWithDynamic(input)"
            :input="input"
            :deep-level="deepLevel"
            :request-params="requestParams"
            :ui-adapter="resolvedAdapter"
            :adapter="getAdapterName()"
            :aria-invalid="hasErrors(input) ? 'true' : 'false'"
            :aria-describedby="hasErrors(input) ? getInputKey(input, index, true) + '-error' : null"
            @input="(value) => onInput(value, input, index)"
            @change="(value) => onInput(value, input, index)"
            @update:value="(value) => onInput(value, input, index)"
            @update:data="(value) => onInput(value, input, index)"
            @update:modelValue="(value) => onInput(value, input, index)"
            @update:currentLanguage="(lang) => onInputLanguageChange(lang, input, index)"
            @load-data="handleLoadData"
          />
          <div
            v-if="hasErrors(input)"
            :id="getInputKey(input, index, true) + '-error'"
            class="invalid-feedback d-block"
            role="alert"
          >
            {{ getErrorMessage(input) }}
          </div>
          <button
            v-if="input.responsiveOverride && typeof input.onInherit === 'function'"
            type="button"
            class="pb-inherit-btn"
            @click="input.onInherit()"
          >
            {{ t('efi.inherit') }}
          </button>
        </div>
      </div>
    </template>
  </component>
</template>

<script>
import { watch, provide, inject } from 'vue-demi';
import { useEditFormInputs } from '../composables/useEditFormInputs';
import { useFormI18n } from '../composables/useFormI18n';
import { EFI_I18N_INJECTION_KEY } from '../composables/useUiI18n';
import { useDynamicOptions } from './composables/useDynamicOptions';
import { useResolvedProps } from './composables/useResolvedProps';
import { inputComponents } from './inputComponents';
import { editFormInputsProps } from './editFormInputsProps';
import pluginRegistry from '../core/PluginRegistry';

export default {
  name: 'EditFormInputs',
  components: inputComponents,
  model: { prop: 'value', event: 'input' },
  props: editFormInputsProps,

  setup(props, { emit }) {
    // Inherit parent's currentLang ref via provide/inject so a nested EFI
    // (inside Tabs/Section/Columns) reflects the outer top-level selector.
    const inheritedLang = inject('efiCurrentLang', null);

    // Shared i18n instance for UI strings + validation. Nested EFIs reuse parent's
    // instance so a single setLocale() call propagates everywhere.
    const inheritedI18n = inject(EFI_I18N_INJECTION_KEY, null);
    const formI18n = inheritedI18n || useFormI18n({
      locale: props.locale || 'en',
      fallback: 'en',
      messages: Object.assign(
        {},
        pluginRegistry.collectMessages(),
        props.messages || {}
      )
    });

    if (!inheritedI18n) {
      // Top-level EFI: keep i18n locale in sync with props.locale changes.
      watch(
        () => props.locale,
        newLocale => {
          if (newLocale) {
            formI18n.setLocale(newLocale);
          }
        }
      );

      // Consumer-supplied translation overrides — merge on change.
      watch(
        () => props.messages,
        newMessages => {
          if (newMessages && typeof newMessages === 'object') {
            for (const [locale, msgs] of Object.entries(newMessages)) {
              if (msgs && typeof msgs === 'object') {
                formI18n.addMessages(locale, msgs);
              }
            }
          }
        },
        { deep: true }
      );
    }

    provide(EFI_I18N_INJECTION_KEY, formI18n);

    const composable = useEditFormInputs({
      initialData: props.modelValue || props.value || {},
      initialSchema: props.schema || [],
      deepLevel: props.deepLevel,
      autoValidate: true,
      ui: { adapter: props.uiAdapter },
      // Forward the shared i18n so validation messages localize (engine.setI18n).
      i18nTranslate: (key, params) => formI18n.t(key, params),
      onDataChange: newData => {
        emit('update:modelValue', newData);
        emit('update:data', newData);
        emit('input', newData);
      },
      onError: err => {
 console.error('EFI', '[EditFormInputs] Error:', err);
}
    });

    // If outer EFI provides a currentLang ref, sync ours to it (and back via watcher).
    if (inheritedLang && composable.currentLang) {
      composable.currentLang.value = inheritedLang.value || composable.currentLang.value;
      watch(
        () => inheritedLang.value,
        v => {
 if (v && composable.currentLang.value !== v) {
composable.currentLang.value = v;
}
}
      );
      watch(
        () => composable.currentLang.value,
        v => {
 if (v && inheritedLang.value !== v) {
inheritedLang.value = v;
}
}
      );
    }

    // Provide our currentLang ref to descendant EFIs (nested in Tabs/Section/Columns).
    provide('efiCurrentLang', composable.currentLang);

    // Sync i18n.locale with currentLang when no explicit locale prop is set.
    if (!inheritedI18n) {
      watch(
        () => composable.currentLang.value,
        lang => {
          if (!props.locale && lang && formI18n.locale.value !== lang) {
            formI18n.setLocale(lang);
          }
        },
        { immediate: true }
      );
    }

    watch(
      () => props.isFlatten !== undefined ? props.isFlatten
        : (props.options?.isFlatten !== undefined ? props.options.isFlatten : true),
      v => composable.setFlattenMode(v),
      { immediate: true }
    );

    watch(
      () => props.schema,
      newSchema => {
 if (Array.isArray(newSchema) && newSchema.length > 0) {
composable.updateSchema(newSchema);
}
},
      { deep: true, immediate: false }
    );

    watch(
      () => (props.modelValue !== null && props.modelValue !== undefined) ? props.modelValue : props.value,
      newVal => {
 if (newVal) {
composable.syncData(newVal);
}
},
      { deep: true, immediate: false }
    );

    return {
      ...composable,
      ...useDynamicOptions(props, composable, { inheritedLang }),
      ...useResolvedProps(props),
      t: formI18n.t
    };
  }
};
</script>

<style scoped>
.form-input-wrapper { margin-bottom: 1rem; }
.form-input-wrapper:last-child { margin-bottom: 0; }
.form-label { font-weight: 500; margin-bottom: 0.5rem; display: block; }
.invalid-feedback { color: #dc3545; font-size: 0.875em; margin-top: 0.25rem; }
.spinner-border { width: 2rem; height: 2rem; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
.pb-override-badge {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #f59e0b;
  margin-left: 6px;
  vertical-align: middle;
}
.pb-inherit-btn {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  background: transparent;
  border: 1px solid currentColor;
  border-radius: 4px;
  color: #3b82f6;
  cursor: pointer;
  font-size: 11px;
  padding: 1px 6px;
  margin-top: 4px;
}
</style>

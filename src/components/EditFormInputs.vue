<template>
  <component :is="mainTag || 'div'">
    <div v-if="isLoading" class="text-center my-3">
      <div class="spinner-border" role="status">
        <!--
            `visually-hidden` and `sr-only` together: the first is Bootstrap 5's
            name for the class that hides an element from the eye but keeps it for
            the screen reader, the second is Tailwind's. This component is the shell
            every adapter renders into, and the two design systems do not share a
            name for it.
        -->
        <span class="visually-hidden sr-only">{{ t('efi.loading') }}</span>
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
              v-if="isRequiredInput(input)"
              class="efi-required"
              :title="t('efi.required')"
              :aria-label="t('efi.required')"
            >*</span>
            <span
              v-if="input.hasOverridesBelow && input.hasOverridesBelow.length > 0"
              class="pb-override-badge"
              :title="t('efi.overriddenOn') + ' ' + input.hasOverridesBelow.join(', ')"
            >●</span>
            <span
              v-if="isMultiLangInput(input)"
              class="efi-lang-badge"
              :title="t('efi.multiLangField')"
            >{{ languageOf(input) }}</span>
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
          <!-- Field help text (schema `description`) — server-side hints
               (setDescription) were previously never rendered, so every hint
               was invisible. Shown as muted help text under the control. -->
          <small
            v-if="inputDescription(input)"
            class="form-text text-muted efi-description"
          >{{ inputDescription(input) }}</small>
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
import { watch, provide, inject, computed } from 'vue';
import { useEditFormInputs } from '../composables/useEditFormInputs';
import { useFormI18n } from '../composables/useFormI18n';
import { EFI_I18N_INJECTION_KEY } from '../composables/useUiI18n';
import { useDynamicOptions } from './composables/useDynamicOptions';
import { useResolvedProps } from './composables/useResolvedProps';
import { inputComponents } from './inputComponents';
import { editFormInputsProps } from './editFormInputsProps';
import pluginRegistry from '../core/PluginRegistry';
import { isVue2 } from '../utils/vue-compat';

export default {
  name: 'EditFormInputs',
  components: inputComponents,
  props: editFormInputsProps,

  setup(props, { emit }) {
    // The adapter the owner installed (the plugin provides it). It is the owner's
    // real UI framework: an application on Vue 3 with bootstrap-vue-next gets
    // 'bootstrap-vue3', on Vue 2 — 'bootstrap-vue2'.
    //
    // It was ignored: the `uiAdapter` prop had the hard-coded value
    // 'bootstrap-vue' — that is the bootstrap-vue 2 LINE — in every
    // application, on Vue 3 too. The BS2 adapters write `<b-form-…>` tags, and
    // in an application on Vue 3 those tags resolve to bootstrap-vue-next
    // components (the names match) — but with the OLD API: `checked` instead
    // of `model-value`, `@input` instead of `@update:model-value`. So the
    // fields looked right but behaved wrong: a checkbox group never toggled, a
    // select never updated, a switch was rendered as a text field with its
    // value inside.
    const hostAdapter = inject('vueEditFormInputsUIAdapter', null);

    // The adapter itself: the owner's own object (a custom adapter or a
    // registry entry installed by the plugin) or a name.
    const adapterSource = computed(() => {
      if (props.uiAdapter) {
        return props.uiAdapter;
      }

      if (hostAdapter) {
        return hostAdapter;
      }

      return isVue2 ? 'bootstrap-vue2' : 'bootstrap-vue3';
    });

    // Its NAME — the field adapters are looked up by it (see getAdapterName():
    // 'bootstrap-vue3' → 'bootstrap3').
    const adapterName = computed(() => {
      const source = adapterSource.value;

      if (typeof source === 'string' && source) {
        return source;
      }

      if (source && typeof source === 'object' && source.name) {
        return source.name;
      }

      return isVue2 ? 'bootstrap-vue2' : 'bootstrap-vue3';
    });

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
      ui: { adapter: adapterName.value },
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

    // Whether a field should show the "required" marker. Requiredness can live
    // either in the `required` schema flag OR (the common server-driven case,
    // e.g. InputsBuilder's setRules(['required'])) in the `rules` string/array —
    // isRequired() only reads the flag, so check both.
    const isRequiredInput = input => {
      if (!input) {
        return false;
      }

      if (input.isRequired && input.isRequired()) {
        return true;
      }

      let rules = null;

      if (input.getOption) {
        rules = input.getOption('rules');
      } else if (input.toObject) {
        rules = input.toObject().rules;
      }

      if (typeof rules === 'string') {
        return rules.split(/[|,]/).map(r => r.trim()).includes('required');
      }

      if (Array.isArray(rules)) {
        return rules.includes('required');
      }

      return false;
    };

    // Schema `description` → muted help text under the field. Same dual-source
    // read as isRequiredInput (DefaultInput getOption vs plugin toObject).
    const inputDescription = input => {
      if (!input) {
        return '';
      }

      if (input.getOption) {
        const d = input.getOption('description');

        if (d) {
          return d;
        }
      }

      if (input.toObject) {
        const obj = input.toObject();

        if (obj && obj.description) {
          return obj.description;
        }
      }

      return '';
    };

    return {
      ...composable,
      ...useDynamicOptions(props, composable, { inheritedLang }),
      ...useResolvedProps(props, adapterSource),
      adapterName,
      isRequiredInput,
      inputDescription,
      t: formI18n.t
    };
  }
};
</script>

<style scoped>
.form-input-wrapper { margin-bottom: 1rem; }
.form-input-wrapper:last-child { margin-bottom: 0; }
.form-label { font-weight: 500; margin-bottom: 0.5rem; display: block; }
/* #dc3545 hit only 4.33 contrast on white where WCAG needs 4.5, and the asterisk
   is the only visual cue that separates a required field from an optional one.
   #b02a37 is the same red a step darker, ~5.1 contrast. */
.efi-required { color: #b02a37; margin-left: 2px; font-weight: 700; cursor: help; }
/* Quiet by design: it answers "is this field translated, and to which language am I typing" without
   competing with the label it sits next to. */
.efi-lang-badge {
  margin-left: 6px; padding: 0 5px; border-radius: 3px; cursor: help;
  font-size: 0.72em; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase;
  color: #4b5563; background: #eef2f7; border: 1px solid #dde3ec; vertical-align: middle;
}
.invalid-feedback { color: #dc3545; font-size: 0.875em; margin-top: 0.25rem; }
.spinner-border { width: 2rem; height: 2rem; }
.visually-hidden { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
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

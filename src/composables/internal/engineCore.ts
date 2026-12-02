import { inject } from 'vue';
import { PB_PLUGIN_REGISTRY_KEY } from '../injectionKeys';
import { pluginRegistry, type PluginRegistry } from '../../core/PluginRegistry';
import { createFormStore } from '../../core/FormStore';
import { createInputFactory } from '../../core/InputFactory';
import { createValidationEngine } from '../../core/ValidationEngine';
import { createSchemaParser } from '../../core/SchemaParser';
import { getLogger, createLoggerFromOptions } from '../../utils/Logger';

/** The form's non-reactive services (store, factory, validation engine, parser, logger), built once from the merged options. */
export function createEngineCore(mergedOptions: any) {
  // explicit option > Vue inject > global default.
  const scopedRegistry: PluginRegistry =
    (mergedOptions.pluginRegistry as PluginRegistry | undefined) ||
    (inject<PluginRegistry | null>(PB_PLUGIN_REGISTRY_KEY, null) as PluginRegistry | null) ||
    pluginRegistry;
  const logger = createLoggerFromOptions({ logging: mergedOptions.logging }) || getLogger();

  const formStore = createFormStore(mergedOptions.initialData, mergedOptions.deepLevel);
  const inputFactory = createInputFactory({ registry: scopedRegistry });
  const validationEngine = createValidationEngine();

  // Rules of this form (the `rules` option) and what an unknown rule name does; both before the schema is parsed.
  validationEngine.registerFormRules(mergedOptions.rules);
  validationEngine.setUnknownRuleMode(mergedOptions.validation?.unknownRule);

  // Localizes validation messages (EditFormInputs.vue forwards its formI18n.t); without setI18n they are English.
  if (typeof mergedOptions.i18nTranslate === 'function') {
    validationEngine.setI18n(mergedOptions.i18nTranslate);
  }

  // The form languages reach `required:all` (and the props context) through the engine.
  validationEngine.setLangListProvider(() => {
    const list = typeof mergedOptions.getLangList === 'function' ? mergedOptions.getLangList() : null;

    return Array.isArray(list) && list.length > 0 ? list : null;
  });

  const schemaParser = createSchemaParser({
    ...mergedOptions.schemaParser,
    inputFactory,
    validationEngine
  });

  return { scopedRegistry, logger, formStore, inputFactory, validationEngine, schemaParser };
}

export function resolveIsFlatten(mergedOptions: any): boolean {
  if (mergedOptions.isFlatten !== undefined) {
    return Boolean(mergedOptions.isFlatten);
  }

  if (mergedOptions.options?.isFlatten !== undefined) {
    return Boolean(mergedOptions.options.isFlatten);
  }

  return true;
}

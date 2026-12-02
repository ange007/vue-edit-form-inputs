import { cloneDeep, get, set } from '../../utils/object';
import type { Ref } from 'vue';
import { schemaDefaultOf } from '../../core/FormStore';
import type { TBaseFormInputSchema } from '../../types/interfaces';

export interface SchemaControllerDeps {
  formStore: any;
  schemaParser: any;
  logger: any;
  mergedOptions: any;
  currentSchema: Ref<TBaseFormInputSchema[]>;
  isLoading: Ref<boolean>;
  isInitializing: Ref<boolean>;
  handleError: (err: Error, ctx: string) => void;
  validateInputs: () => Promise<any> | any;
  /** The model got schema defaults for these keys: the baseline takes them and the parent is told (once). */
  onDefaultsApplied?: (keys: string[]) => void;
  /** The schema is known: start loading the lazy components it uses. */
  onSchema?: (schema: TBaseFormInputSchema[]) => void;
}

export interface SchemaController {
  updateSchema(newSchema: TBaseFormInputSchema[]): Promise<void>;
  initialize(): Promise<void>;
}

export function createSchemaController(deps: SchemaControllerDeps): SchemaController {
  const {
    formStore,
    schemaParser,
    logger,
    mergedOptions,
    currentSchema,
    isLoading,
    isInitializing,
    handleError,
    validateInputs,
    onDefaultsApplied,
    onSchema
  } = deps;

  /**
   * What a field displays from its schema (`value`, else `default`) must be in the model too, or
   * validate()/submit() judge a different form than the one on screen. Only a key the model lacks
   * (`undefined`) is filled: an incoming record wins, `null` and `''` are values. The defaults join the
   * baseline (the form is not dirty because of them) and are reported once through onDataChange.
   */
  const applyDefaults = () => {
    const data = formStore.getData() || {};
    const appliedKeys = new Set<string>();

    for (const input of formStore.getInputs()) {
      const key = input && input.getKey ? String(input.getKey() || '') : '';

      if (!key || (typeof input.isStructure === 'function' && input.isStructure())) {
        continue;
      }

      const dflt = schemaDefaultOf(input);

      if (dflt === undefined) {
        continue;
      }

      if (key.includes('.')) {
        // A dotted key is a path into nested data: write under its first segment.
        if (data[key] !== undefined || get(data, key) !== undefined) {
          continue;
        }

        const [top, ...rest] = key.split('.');

        formStore.updateData(top, set(cloneDeep(data[top]) || {}, rest.join('.'), cloneDeep(dflt)));
        appliedKeys.add(top);

        continue;
      } else {
        if (data[key] !== undefined) {
          continue;
        }

        formStore.updateData(key, cloneDeep(dflt));
      }

      appliedKeys.add(key);
    }

    if (appliedKeys.size > 0) {
      onDefaultsApplied?.(Array.from(appliedKeys));
    }
  };

  const updateSchema = async (newSchema: TBaseFormInputSchema[]) => {
    try {
      isLoading.value = true;
      currentSchema.value = newSchema;
      onSchema?.(newSchema);

      const parseResult = schemaParser.parse(newSchema);

      if (parseResult.errors.length > 0) {
        logger.warn('useEditFormInputs', 'Schema parsing errors', parseResult.errors);
      }

      formStore.setInputs(parseResult.inputs);

      if (mergedOptions.onSchemaChange) {
        mergedOptions.onSchemaChange(newSchema);
      }

      logger.info('useEditFormInputs', 'Schema updated', {
        totalInputs: parseResult.metadata.totalInputs,
        inputTypes: parseResult.metadata.inputTypes
      });
    } catch (error) {
      handleError(error as Error, 'updateSchema');
    } finally {
      isLoading.value = false;
    }
  };

  const initialize = async () => {
    try {
      isInitializing.value = true;
      logger.info('useEditFormInputs', 'Initializing useEditFormInputs...');

      if (currentSchema.value.length > 0) {
        await updateSchema(currentSchema.value as TBaseFormInputSchema[]);
        applyDefaults();
      }

      // Always: errors/isValid are true from the first render (an empty "add" form with required
      // fields is invalid); which errors are SHOWN is decided by the error API (touched / showErrors).
      if (mergedOptions.autoValidate) {
        await validateInputs();
      }

      logger.info('useEditFormInputs', 'useEditFormInputs initialized successfully');
    } catch (error) {
      handleError(error as Error, 'initialize');
    } finally {
      isInitializing.value = false;
    }
  };

  return { updateSchema, initialize };
}

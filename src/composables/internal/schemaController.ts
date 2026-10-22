import type { Ref } from 'vue';
import type { TBaseFormInputSchema } from '../../types/interfaces';

export interface SchemaControllerDeps {
  formStore: any
  schemaParser: any
  logger: any
  mergedOptions: any
  currentSchema: Ref<TBaseFormInputSchema[]>
  isLoading: Ref<boolean>
  isInitializing: Ref<boolean>
  handleError: (err: Error, ctx: string) => void
  validateInputs: () => Promise<any> | any
}

export interface SchemaController {
  updateSchema(newSchema: TBaseFormInputSchema[]): Promise<void>
  initialize(): Promise<void>
}

export function createSchemaController(deps: SchemaControllerDeps): SchemaController {
  const {
    formStore, schemaParser, logger, mergedOptions,
    currentSchema, isLoading, isInitializing, handleError, validateInputs
  } = deps;

  const updateSchema = async (newSchema: TBaseFormInputSchema[]) => {
    try {
      isLoading.value = true;
      currentSchema.value = newSchema;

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
      }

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

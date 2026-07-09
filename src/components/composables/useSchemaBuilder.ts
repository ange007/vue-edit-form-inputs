/**
 * Composable for building inputs from schema
 */
import _ from 'lodash';

export function useSchemaBuilder() {
  const extractInitialValues = (
    currentInputs: any[],
    currentData: Record<string, any>,
    isFlatten: boolean
  ): Record<string, any> => {
    try {
      const extractedData = {};

      if (currentInputs && currentInputs.length > 0) {
        for (const input of currentInputs) {
          if (input.getKey && input.getValue) {
            const key = input.getKey();
            const value = input.getValue();

            if (key && value !== undefined && value !== null) {
              if (isFlatten) {
                extractedData[key] = value;
              } else {
                const keys = key.split('.');
                let current = extractedData;

                for (let i = 0; i < keys.length - 1; i++) {
                  if (!current[keys[i]]) {
                    current[keys[i]] = {};
                  }

                  current = current[keys[i]];
                }

                current[keys[keys.length - 1]] = value;
              }
            }
          }
        }
      }

      const lodashRef = typeof window !== 'undefined' && window._ ? window._ : _;

      return lodashRef.merge({}, currentData, extractedData);
    } catch (error) {
      console.error('[EditFormInputs] Error extracting initial values:', error);

      return currentData;
    }
  };

  const buildInputs = async (
    schema: any[],
    inputs: any[],
    schemaParser: any,
    currentLang: string,
    resolvedIsMultiLang: boolean,
    currentOptions: Record<string, any>,
    currentData: Record<string, any>,
    isReadingInputs: boolean,
    isUpdatingData: boolean,
    isInitializing: boolean,
    isMounting: boolean,
    debouncedEmitUpdate: any,
    pushEvent = false,
    setCurrentInputs: (inputs: any[]) => void,
    setCurrentData: (data: Record<string, any>) => void,
    setLoading: (loading: boolean) => void,
    setReadingInputs: (reading: boolean) => void
  ): Promise<void> => {
    if (isReadingInputs) {
      console.log('[EditFormInputs] buildInputs: Already reading inputs, skipping to prevent recursion');

      return;
    }

    if (isUpdatingData) {
      console.log('[EditFormInputs] buildInputs: Component is updating data, skipping');

      return;
    }

    if ((isMounting && !pushEvent) || (isInitializing && !pushEvent)) {
      console.log('[EditFormInputs] buildInputs: Component is mounting/initializing, skipping');

      return;
    }

    setReadingInputs(true);

    const readingTimeout = setTimeout(() => {
      if (isReadingInputs) {
        console.warn('[EditFormInputs] buildInputs: Timeout reached, forcing completion');
        setReadingInputs(false);
        setLoading(false);
      }
    }, 5000);

    try {
      console.log('[EditFormInputs] buildInputs: starting with schema/inputs');

      // Prepare source schema
      let sourceSchema = null;

      if (schema && schema.length > 0) {
        sourceSchema = schema;
      } else if (inputs && inputs.length > 0) {
        try {
          sourceSchema = inputs.map(item => {
            if (item && typeof item === 'object' && typeof item.toObject === 'function') {
              return item.toObject();
            }

            return item;
          });
        } catch (e) {
          console.warn('[EditFormInputs] Failed to convert inputs to schema, using as-is', e);
          sourceSchema = inputs;
        }
      }

      if (!sourceSchema || sourceSchema.length === 0) {
        throw new Error('[EditFormInputs] Empty Schema/Inputs');
      }

      // Update SchemaParser options
      if (!schemaParser) {
        throw new Error('[EditFormInputs] SchemaParser is not available');
      }

      if (typeof schemaParser.setLanguage !== 'function') {
        throw new Error('[EditFormInputs] SchemaParser methods not available');
      }

      try {
        schemaParser.setLanguage(currentLang);
        schemaParser.setMultiLang(resolvedIsMultiLang);

        if (currentOptions.strictMode !== undefined) {
          schemaParser.setStrictMode(currentOptions.strictMode);
        }

        console.log('[EditFormInputs] SchemaParser options updated successfully');
      } catch (methodError) {
        console.error('[EditFormInputs] Error calling SchemaParser methods:', methodError);
        throw new Error(`[EditFormInputs] Failed to update SchemaParser options`);
      }

      const parseResult = schemaParser.parse(sourceSchema);

      console.warn('[EditFormInputs] 🏗️ buildInputs: parseResult inputs count=', parseResult?.inputs?.length);

      if (parseResult.errors.length > 0) {
        console.error('Schema parsing errors:', parseResult.errors);
      }

      if (!parseResult.inputs || parseResult.inputs.length === 0) {
        throw new Error('[EditFormInputs] No inputs generated');
      }

      setCurrentInputs(parseResult.inputs || []);
      console.warn('[EditFormInputs] ✅ buildInputs: created', parseResult.inputs.length, 'inputs');

      const extractedData = extractInitialValues(parseResult.inputs, currentData, currentOptions.isFlatten);

      const hasExistingData = currentData && Object.keys(currentData).length > 0;

      if (hasExistingData) {
        console.log('[EditFormInputs] buildInputs: Already have data, preserving it');
      } else if (extractedData && Object.keys(extractedData).length > 0) {
        console.log('[EditFormInputs] buildInputs: Setting initial data from schema defaults');
        setCurrentData(extractedData);

        if (!isUpdatingData && !isInitializing && debouncedEmitUpdate) {
          debouncedEmitUpdate(extractedData);
        }
      }
    } catch (error) {
      console.error('[EditFormInputs] Error in buildInputs:', error);
      setCurrentInputs([]);
    } finally {
      clearTimeout(readingTimeout);
      setReadingInputs(false);
      setLoading(false);
    }
  };

  return {
    buildInputs,
    extractInitialValues
  };
}

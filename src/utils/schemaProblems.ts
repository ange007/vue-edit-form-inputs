import type { SchemaValidationResult } from '../schema/validateSchema';

/** The developer's message for a schema that cannot render as written; null when it can. */
export function describeSchemaProblems(result: SchemaValidationResult): string | null {
  if (result.valid) {
    return null;
  }

  const lines = result.errors.map(e => `  ${e.path || '(schema)'}: ${e.message}`);

  return `[vue-edit-form-inputs] The schema has ${result.errors.length} problem(s):\n${lines.join('\n')}`;
}

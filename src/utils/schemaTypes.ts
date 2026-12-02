// Keys whose values are data or rules, never nested inputs.
const NOT_INPUTS = new Set(['params', 'value', 'default', 'validation', 'rules', 'options', 'items', 'visible']);
const MAX_DEPTH = 24;

/**
 * Every input `type` a schema draws, nested structures included (`inputs`, a list's `template`, tabs, columns).
 * `items` is walked only when it holds objects with their own `inputs` (a column), not a select's option list.
 */
export function collectSchemaTypes(schema: unknown): Set<string> {
  const types = new Set<string>();

  const walk = (node: unknown, depth: number): void => {
    if (!node || typeof node !== 'object' || depth > MAX_DEPTH) {
      return;
    }

    if (Array.isArray(node)) {
      node.forEach(item => walk(item, depth + 1));

      return;
    }

    const record = node as Record<string, unknown>;

    if (typeof record.type === 'string') {
      types.add(record.type);
    }

    for (const [key, child] of Object.entries(record)) {
      if (key === 'items' && Array.isArray(child)) {
        child.forEach(item => item && typeof item === 'object' && 'inputs' in item && walk(item, depth + 1));
      } else if (!NOT_INPUTS.has(key)) {
        walk(child, depth + 1);
      }
    }
  };

  walk(schema, 0);

  return types;
}

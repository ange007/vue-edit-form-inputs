import type { TBaseFormInputSchema } from '../../types/interfaces';

export function createDefaultValidator(type: string): (schema: TBaseFormInputSchema) => boolean {
  return (schema: TBaseFormInputSchema) => {
    if (!schema.type || schema.type !== type) {
      return false;
    }

    switch (type) {
      case 'select':
      case 'radio':
        // Don't require options - they can be loaded dynamically or empty
        return true;

      case 'range':
        // Range can work without explicit min/max (uses defaults 0-100)
        return true;

      case 'tabs':
        const tabsSchema = schema as any;
        const tabsArray = tabsSchema.tabs || tabsSchema.inputs || tabsSchema.items;

        return !!(tabsArray && Array.isArray(tabsArray));

      case 'columns':
        const columnsSchema = schema as any;
        const columnsArray = columnsSchema.columns || columnsSchema.inputs || columnsSchema.items;

        return !!(columnsArray && Array.isArray(columnsArray));

      default:
        return true;
    }
  };
}

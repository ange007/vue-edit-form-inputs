/**
 * Does a component declare the prop `name` (camelCase or kebab-case; its own `props`, `extends` or `mixins`)?
 * Used to hand a prop only to a component that takes it: an undeclared one falls through to the root
 * element as an HTML attribute (`input="[object Object]"`).
 */
export function declaresProp(component: unknown, name: string): boolean {
  const kebab = name.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
  const seen = new Set<unknown>();

  const walk = (comp: any): boolean => {
    if (!comp || typeof comp !== 'object' || seen.has(comp)) {
      return false;
    }

    seen.add(comp);

    const declared = comp.props;

    if (
      Array.isArray(declared)
        ? declared.includes(name) || declared.includes(kebab)
        : !!declared && (name in declared || kebab in declared)
    ) {
      return true;
    }

    return walk(comp.extends) || (comp.mixins || []).some(walk);
  };

  return walk(component);
}

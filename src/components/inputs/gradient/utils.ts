export type GradientStop = { color: string; position: number };

export type GradientValue = {
  type: 'linear' | 'radial';
  angle: number;
  stops: GradientStop[];
};

export const DEFAULT_GRADIENT: GradientValue = {
  type: 'linear',
  angle: 90,
  stops: [
    { color: '#ffffff', position: 0 },
    { color: '#000000', position: 100 }
  ]
};

export function gradientToCss(g: GradientValue | null | undefined): string {
  if (!g || !Array.isArray(g.stops) || g.stops.length < 2) {
    return '';
  }

  const stops = [...g.stops]
    .sort((a, b) => a.position - b.position)
    .map(s => `${s.color} ${Math.max(0, Math.min(100, s.position))}%`)
    .join(', ');

  if (g.type === 'radial') {
    return `radial-gradient(circle, ${stops})`;
  }

  return `linear-gradient(${g.angle ?? 90}deg, ${stops})`;
}

export function isGradientValue(v: any): v is GradientValue {
  return (
    !!v &&
    typeof v === 'object' &&
    (v.type === 'linear' || v.type === 'radial') &&
    Array.isArray(v.stops) &&
    v.stops.length >= 2
  );
}

export function normalizeGradient(v: any): GradientValue {
  // Always a deep clone: addStop()/removeStop() mutate the stops in place, which must not leak back
  // into the object the host passed as `modelValue` (shared constant, store state, another field's value).
  if (isGradientValue(v)) {
    return JSON.parse(JSON.stringify(v));
  }

  return JSON.parse(JSON.stringify(DEFAULT_GRADIENT));
}

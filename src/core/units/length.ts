export type LengthUnit = 'mm' | 'cm' | 'm' | 'in' | 'ft';

export const CANONICAL_LENGTH_UNIT: LengthUnit = 'm';

const LENGTH_TO_METERS: Readonly<Record<LengthUnit, number>> = {
  mm: 0.001,
  cm: 0.01,
  m: 1.0,
  in: 0.0254,
  ft: 0.3048,
};

export function validatePhysicalLength(value: number): void {
  if (!Number.isFinite(value)) {
    throw new Error(`Invalid length value: ${value}. Value must be a finite number.`);
  }
  if (value < 0) {
    throw new Error(`Physical length cannot be negative: ${value}`);
  }
}

export function toCanonicalLength(value: number, unit: LengthUnit): number {
  validatePhysicalLength(value);
  const factor = LENGTH_TO_METERS[unit];
  if (!factor) {
    throw new Error(`Unsupported length unit: ${unit}`);
  }
  return value * factor;
}

export function fromCanonicalLength(meters: number, targetUnit: LengthUnit): number {
  validatePhysicalLength(meters);
  const factor = LENGTH_TO_METERS[targetUnit];
  if (!factor) {
    throw new Error(`Unsupported length unit: ${targetUnit}`);
  }
  return meters / factor;
}

export function convertLength(value: number, from: LengthUnit, to: LengthUnit): number {
  if (from === to) {
    validatePhysicalLength(value);
    return value;
  }
  const inMeters = toCanonicalLength(value, from);
  return fromCanonicalLength(inMeters, to);
}

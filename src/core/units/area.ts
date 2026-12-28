export type AreaUnit = 'mm²' | 'cm²' | 'm²' | 'in²' | 'ft²';

export const CANONICAL_AREA_UNIT: AreaUnit = 'm²';

const AREA_TO_SQ_METERS: Readonly<Record<AreaUnit, number>> = {
  'mm²': 0.000001,
  'cm²': 0.0001,
  'm²': 1.0,
  'in²': 0.00064516,
  'ft²': 0.09290304,
};

export function validatePhysicalArea(value: number): void {
  if (!Number.isFinite(value)) {
    throw new Error(`Invalid area value: ${value}. Must be finite.`);
  }
  if (value < 0) {
    throw new Error(`Physical area cannot be negative: ${value}`);
  }
}

export function toCanonicalArea(value: number, unit: AreaUnit): number {
  validatePhysicalArea(value);
  const factor = AREA_TO_SQ_METERS[unit];
  if (!factor) {
    throw new Error(`Unsupported area unit: ${unit}`);
  }
  return value * factor;
}

export function fromCanonicalArea(sqMeters: number, targetUnit: AreaUnit): number {
  validatePhysicalArea(sqMeters);
  const factor = AREA_TO_SQ_METERS[targetUnit];
  if (!factor) {
    throw new Error(`Unsupported area unit: ${targetUnit}`);
  }
  return sqMeters / factor;
}

export function convertArea(value: number, from: AreaUnit, to: AreaUnit): number {
  if (from === to) {
    validatePhysicalArea(value);
    return value;
  }
  const inSqMeters = toCanonicalArea(value, from);
  return fromCanonicalArea(inSqMeters, to);
}

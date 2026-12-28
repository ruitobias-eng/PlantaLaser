export type VolumeUnit = 'mm³' | 'cm³' | 'm³' | 'l';

export const CANONICAL_VOLUME_UNIT: VolumeUnit = 'm³';

const VOLUME_TO_CUBIC_METERS: Readonly<Record<VolumeUnit, number>> = {
  'mm³': 1e-9,
  'cm³': 1e-6,
  'm³': 1.0,
  l: 0.001,
};

export function validatePhysicalVolume(value: number): void {
  if (!Number.isFinite(value)) {
    throw new Error(`Invalid volume value: ${value}. Must be finite.`);
  }
  if (value < 0) {
    throw new Error(`Physical volume cannot be negative: ${value}`);
  }
}

export function toCanonicalVolume(value: number, unit: VolumeUnit): number {
  validatePhysicalVolume(value);
  const factor = VOLUME_TO_CUBIC_METERS[unit];
  if (!factor) {
    throw new Error(`Unsupported volume unit: ${unit}`);
  }
  return value * factor;
}

export function fromCanonicalVolume(cubicMeters: number, targetUnit: VolumeUnit): number {
  validatePhysicalVolume(cubicMeters);
  const factor = VOLUME_TO_CUBIC_METERS[targetUnit];
  if (!factor) {
    throw new Error(`Unsupported volume unit: ${targetUnit}`);
  }
  return cubicMeters / factor;
}

export function convertVolume(value: number, from: VolumeUnit, to: VolumeUnit): number {
  if (from === to) {
    validatePhysicalVolume(value);
    return value;
  }
  const inCubicMeters = toCanonicalVolume(value, from);
  return fromCanonicalVolume(inCubicMeters, to);
}

export type AngleUnit = 'deg' | 'rad';

export const CANONICAL_ANGLE_UNIT: AngleUnit = 'rad';

export function degToRad(degrees: number): number {
  if (!Number.isFinite(degrees)) {
    throw new Error(`Invalid angle degrees: ${degrees}`);
  }
  return (degrees * Math.PI) / 180;
}

export function radToDeg(radians: number): number {
  if (!Number.isFinite(radians)) {
    throw new Error(`Invalid angle radians: ${radians}`);
  }
  return (radians * 180) / Math.PI;
}

export function normalizeAngleRad(radians: number): number {
  if (!Number.isFinite(radians)) {
    throw new Error(`Invalid angle radians: ${radians}`);
  }
  const twoPi = 2 * Math.PI;
  let angle = radians % twoPi;
  if (angle < 0) {
    angle += twoPi;
  }
  return angle;
}

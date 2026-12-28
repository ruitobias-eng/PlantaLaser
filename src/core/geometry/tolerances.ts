/**
 * PlantaLaser Pro - Geometric Tolerances and Precision System
 * Separates computational, physical, and survey tolerances.
 */

// Floating-point computational precision epsilon
export const NUMERICAL_EPSILON = 1e-9;

// Angular tolerance (approx 0.05 degrees in radians)
export const ANGULAR_TOLERANCE_RAD = 0.000872665;

// Survey polygon closure tolerance (5 mm)
export const CLOSURE_TOLERANCE_METERS = 0.005;

// Physical surveying tolerance (1 cm)
export const PHYSICAL_SURVEY_TOLERANCE_METERS = 0.01;

// Comparison epsilon for tests and geometric invariants
export const TEST_COMPARISON_EPSILON = 1e-6;

export function isNearlyEqual(a: number, b: number, epsilon: number = NUMERICAL_EPSILON): boolean {
  if (a === b) return true;
  const diff = Math.abs(a - b);
  if (diff <= epsilon) return true;
  // Relative comparison for large scale values
  const maxAbs = Math.max(Math.abs(a), Math.abs(b));
  return maxAbs > 0 && diff / maxAbs <= epsilon;
}

export function isNearlyZero(val: number, epsilon: number = NUMERICAL_EPSILON): boolean {
  return Math.abs(val) <= epsilon;
}

export function arePointsNearlyEqual(
  p1: { readonly x: number; readonly y: number },
  p2: { readonly x: number; readonly y: number },
  epsilon: number = NUMERICAL_EPSILON
): boolean {
  return isNearlyEqual(p1.x, p2.x, epsilon) && isNearlyEqual(p1.y, p2.y, epsilon);
}

import { Point2D } from '../models/Point2D';
import { NUMERICAL_EPSILON } from './tolerances';
import { calculatePolygonArea } from './polygon';

/**
 * Checks if point q lies on segment pr.
 */
function onSegment(p: Point2D, q: Point2D, r: Point2D): boolean {
  return (
    q.x <= Math.max(p.x, r.x) + NUMERICAL_EPSILON &&
    q.x >= Math.min(p.x, r.x) - NUMERICAL_EPSILON &&
    q.y <= Math.max(p.y, r.y) + NUMERICAL_EPSILON &&
    q.y >= Math.min(p.y, r.y) - NUMERICAL_EPSILON
  );
}

/**
 * Returns orientation of triplet (p, q, r):
 * 0 -> colinear, 1 -> clockwise, 2 -> counterclockwise
 */
function orientationTriplet(p: Point2D, q: Point2D, r: Point2D): number {
  const val = (q.y - p.y) * (r.x - q.x) - (q.x - p.x) * (r.y - q.y);
  if (Math.abs(val) <= NUMERICAL_EPSILON) return 0;
  return val > 0 ? 1 : 2;
}

/**
 * Tests whether segment p1-q1 strictly or properly intersects segment p2-q2.
 * If includeEndpoints is false, touching at shared vertices is not considered intersection.
 */
export function segmentsIntersect(
  p1: Point2D,
  q1: Point2D,
  p2: Point2D,
  q2: Point2D,
  includeEndpoints: boolean = false
): boolean {
  const o1 = orientationTriplet(p1, q1, p2);
  const o2 = orientationTriplet(p1, q1, q2);
  const o3 = orientationTriplet(p2, q2, p1);
  const o4 = orientationTriplet(p2, q2, q1);

  // General case (straddling lines)
  if (o1 !== o2 && o3 !== o4) {
    if (!includeEndpoints) {
      // Check if intersection occurs strictly inside both segments
      const denom = (q1.x - p1.x) * (q2.y - p2.y) - (q1.y - p1.y) * (q2.x - p2.x);
      if (Math.abs(denom) > NUMERICAL_EPSILON) {
        const t = ((p2.x - p1.x) * (q2.y - p2.y) - (p2.y - p1.y) * (q2.x - p2.x)) / denom;
        const u = ((p2.x - p1.x) * (q1.y - p1.y) - (p2.y - p1.y) * (q1.x - p1.x)) / denom;
        return (
          t > NUMERICAL_EPSILON &&
          t < 1 - NUMERICAL_EPSILON &&
          u > NUMERICAL_EPSILON &&
          u < 1 - NUMERICAL_EPSILON
        );
      }
    }
    return true;
  }

  if (includeEndpoints) {
    if (o1 === 0 && onSegment(p1, p2, q1)) return true;
    if (o2 === 0 && onSegment(p1, q2, q1)) return true;
    if (o3 === 0 && onSegment(p2, p1, q2)) return true;
    if (o4 === 0 && onSegment(p2, q1, q2)) return true;
  }

  return false;
}

/**
 * Detects if a closed polygon boundary self-intersects.
 */
export function isPolygonSelfIntersecting(vertices: readonly Point2D[]): boolean {
  const n = vertices.length;
  if (n < 4) return false;

  for (let i = 0; i < n; i++) {
    const a1 = vertices[i]!;
    const a2 = vertices[(i + 1) % n]!;

    for (let j = i + 1; j < n; j++) {
      // Adjacent edges share a vertex, skip them
      if (Math.abs(i - j) <= 1 || (i === 0 && j === n - 1)) {
        continue;
      }

      const b1 = vertices[j]!;
      const b2 = vertices[(j + 1) % n]!;

      if (segmentsIntersect(a1, a2, b1, b2, false)) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Point in polygon test using ray casting algorithm.
 */
export function isPointInsidePolygon(point: Point2D, vertices: readonly Point2D[]): boolean {
  const n = vertices.length;
  if (n < 3) return false;

  let inside = false;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = vertices[i]!.x;
    const yi = vertices[i]!.y;
    const xj = vertices[j]!.x;
    const yj = vertices[j]!.y;

    const intersect =
      yi > point.y !== yj > point.y &&
      point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi;

    if (intersect) inside = !inside;
  }

  return inside;
}

export interface PolygonValidationResult {
  readonly isValid: boolean;
  readonly errors: readonly string[];
}

export function validatePolygonGeometry(vertices: readonly Point2D[]): PolygonValidationResult {
  const errors: string[] = [];

  if (vertices.length < 3) {
    errors.push(`Polygon must have at least 3 vertices (found ${vertices.length})`);
  }

  for (let i = 0; i < vertices.length; i++) {
    const v = vertices[i]!;
    if (!Number.isFinite(v.x) || !Number.isFinite(v.y)) {
      errors.push(`Vertex ${i} contains non-finite coordinates (${v.x}, ${v.y})`);
    }
  }

  if (errors.length === 0) {
    const area = calculatePolygonArea(vertices);
    if (area <= NUMERICAL_EPSILON) {
      errors.push(`Polygon has zero or degenerate area (${area})`);
    }

    if (isPolygonSelfIntersecting(vertices)) {
      errors.push('Polygon boundary is self-intersecting (complex polygon)');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

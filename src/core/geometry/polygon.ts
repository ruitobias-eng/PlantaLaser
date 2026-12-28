import { Point2D } from '../models/Point2D';
import { distance2D } from './distance';
import { NUMERICAL_EPSILON } from './tolerances';

/**
 * Calculates signed polygon area using the Shoelace formula (Gauss's area formula).
 * Positive indicates counter-clockwise orientation, negative indicates clockwise.
 */
export function calculateSignedPolygonArea(vertices: readonly Point2D[]): number {
  const n = vertices.length;
  if (n < 3) return 0;

  let sum = 0;
  for (let i = 0; i < n; i++) {
    const current = vertices[i]!;
    const next = vertices[(i + 1) % n]!;
    sum += current.x * next.y - next.x * current.y;
  }
  return 0.5 * sum;
}

/**
 * Calculates absolute polygon area.
 */
export function calculatePolygonArea(vertices: readonly Point2D[]): number {
  return Math.abs(calculateSignedPolygonArea(vertices));
}

/**
 * Calculates polygon perimeter by summing consecutive edge distances.
 */
export function calculatePolygonPerimeter(vertices: readonly Point2D[]): number {
  const n = vertices.length;
  if (n < 2) return 0;

  let perimeter = 0;
  for (let i = 0; i < n; i++) {
    const current = vertices[i]!;
    const next = vertices[(i + 1) % n]!;
    perimeter += distance2D(current, next);
  }
  return perimeter;
}

/**
 * Calculates polygon centroid (geometric center of mass).
 */
export function calculatePolygonCentroid(vertices: readonly Point2D[]): Point2D {
  const n = vertices.length;
  if (n === 0) throw new Error('Cannot calculate centroid of empty polygon');
  if (n === 1) return { ...vertices[0]! };
  if (n === 2) {
    return {
      x: (vertices[0]!.x + vertices[1]!.x) / 2,
      y: (vertices[0]!.y + vertices[1]!.y) / 2,
    };
  }

  const signedArea = calculateSignedPolygonArea(vertices);
  if (Math.abs(signedArea) <= NUMERICAL_EPSILON) {
    // Degenerate polygon; fallback to arithmetic average of vertices
    let avgX = 0;
    let avgY = 0;
    for (const v of vertices) {
      avgX += v.x;
      avgY += v.y;
    }
    return { x: avgX / n, y: avgY / n };
  }

  let cx = 0;
  let cy = 0;
  for (let i = 0; i < n; i++) {
    const current = vertices[i]!;
    const next = vertices[(i + 1) % n]!;
    const factor = current.x * next.y - next.x * current.y;
    cx += (current.x + next.x) * factor;
    cy += (current.y + next.y) * factor;
  }

  const factor = 1 / (6 * signedArea);
  return {
    x: cx * factor,
    y: cy * factor,
  };
}

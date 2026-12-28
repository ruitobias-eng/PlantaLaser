import { Point2D } from '../models/Point2D';
import { crossProduct2, subtractVector2 } from './vector2';
import { isPointInsidePolygon } from './intersections';

export interface Triangle2D {
  readonly a: Point2D;
  readonly b: Point2D;
  readonly c: Point2D;
}

/**
 * Triangulates a simple non-self-intersecting 2D polygon using ear clipping.
 */
export function triangulatePolygon(vertices: readonly Point2D[]): Triangle2D[] {
  const n = vertices.length;
  if (n < 3) return [];
  if (n === 3) {
    return [{ a: vertices[0]!, b: vertices[1]!, c: vertices[2]! }];
  }

  // Work with indexed list
  const indices: number[] = Array.from({ length: n }, (_, i) => i);
  const triangles: Triangle2D[] = [];

  function isEar(i: number): boolean {
    const prev = vertices[indices[(i - 1 + indices.length) % indices.length]!]!;
    const curr = vertices[indices[i]!]!;
    const next = vertices[indices[(i + 1) % indices.length]!]!;

    // Check if convex
    const v1 = subtractVector2(curr, prev);
    const v2 = subtractVector2(next, curr);
    if (crossProduct2(v1, v2) <= 0) {
      return false;
    }

    const tri = [prev, curr, next];
    // Check if any other vertex lies inside this triangle
    for (let j = 0; j < indices.length; j++) {
      if (
        j === (i - 1 + indices.length) % indices.length ||
        j === i ||
        j === (i + 1) % indices.length
      ) {
        continue;
      }
      const pt = vertices[indices[j]!]!;
      if (isPointInsidePolygon(pt, tri)) {
        return false;
      }
    }
    return true;
  }

  let count = indices.length;
  let attempts = 0;
  const maxAttempts = count * count;

  while (indices.length > 3 && attempts < maxAttempts) {
    let earFound = false;
    for (let i = 0; i < indices.length; i++) {
      if (isEar(i)) {
        const prevIdx = indices[(i - 1 + indices.length) % indices.length]!;
        const currIdx = indices[i]!;
        const nextIdx = indices[(i + 1) % indices.length]!;

        triangles.push({
          a: vertices[prevIdx]!,
          b: vertices[currIdx]!,
          c: vertices[nextIdx]!,
        });

        indices.splice(i, 1);
        earFound = true;
        break;
      }
    }
    if (!earFound) {
      break;
    }
    attempts++;
  }

  if (indices.length === 3) {
    triangles.push({
      a: vertices[indices[0]!]!,
      b: vertices[indices[1]!]!,
      c: vertices[indices[2]!]!,
    });
  }

  return triangles;
}

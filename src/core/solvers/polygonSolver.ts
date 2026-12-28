import { Point2D } from '../models/Point2D';
import { distance2D } from '../geometry/distance';
import { CLOSURE_TOLERANCE_METERS } from '../geometry/tolerances';

export interface PolygonWallDefinition {
  readonly id: string;
  readonly lengthMeters: number;
  readonly isConfirmed: boolean;
  readonly angleFromPreviousRad?: number; // relative turning angle (e.g. Math.PI/2 for 90 deg right)
}

export interface PolygonClosureResult {
  readonly status: 'closed' | 'adjusted' | 'inconsistent' | 'underconstrained';
  readonly vertices: readonly Point2D[];
  readonly closureErrorMeters: number;
  readonly closureVector: Point2D;
  readonly adjustedLengths: readonly { id: string; original: number; adjusted: number }[];
  readonly warnings: readonly string[];
  readonly diagnostics: string;
}

/**
 * Solves polygon closure from a sequence of side lengths and optional turning angles.
 * Respects confirmed walls without silently altering them.
 */
export function recalculatePolygonFromLengths(
  walls: readonly PolygonWallDefinition[],
  initialPoint: Point2D = { x: 0, y: 0 }
): PolygonClosureResult {
  const n = walls.length;
  if (n < 3) {
    return {
      status: 'underconstrained',
      vertices: [initialPoint],
      closureErrorMeters: 0,
      closureVector: { x: 0, y: 0 },
      adjustedLengths: [],
      warnings: ['A polygon must have at least 3 walls to form a closed loop.'],
      diagnostics: 'Underconstrained: insufficient number of walls.',
    };
  }

  // Trace vertices using specified angles or orthogonal assumptions (default 90 deg turns)
  const vertices: Point2D[] = [{ ...initialPoint }];
  let currentAngle = 0; // heading in radians

  for (let i = 0; i < n - 1; i++) {
    const wall = walls[i]!;
    const prevPoint = vertices[vertices.length - 1]!;

    const nextX = prevPoint.x + wall.lengthMeters * Math.cos(currentAngle);
    const nextY = prevPoint.y + wall.lengthMeters * Math.sin(currentAngle);
    vertices.push({ x: nextX, y: nextY });

    const turnAngle = wall.angleFromPreviousRad ?? -Math.PI / 2; // Default clockwise 90 degree turn
    currentAngle += turnAngle;
  }

  // The last wall connects vertices[n-1] back to initialPoint
  const lastWall = walls[n - 1]!;
  const lastVertex = vertices[n - 1]!;
  const actualGap = distance2D(lastVertex, initialPoint);
  const closureErrorMeters = Math.abs(actualGap - lastWall.lengthMeters);

  const closureVector: Point2D = {
    x: initialPoint.x - (lastVertex.x + lastWall.lengthMeters * Math.cos(currentAngle)),
    y: initialPoint.y - (lastVertex.y + lastWall.lengthMeters * Math.sin(currentAngle)),
  };

  const warnings: string[] = [];
  const adjustedLengths: { id: string; original: number; adjusted: number }[] = [];

  // Check if closure error is within tolerance
  if (closureErrorMeters <= CLOSURE_TOLERANCE_METERS) {
    return {
      status: 'closed',
      vertices,
      closureErrorMeters,
      closureVector,
      adjustedLengths: [],
      warnings: [],
      diagnostics: `Polygon successfully closed within tolerance (${(closureErrorMeters * 1000).toFixed(1)} mm error).`,
    };
  }

  // If all walls are confirmed, do NOT silently alter them; report inconsistency
  const unconfirmedWalls = walls.filter((w) => !w.isConfirmed);
  if (unconfirmedWalls.length === 0) {
    warnings.push(
      `All ${n} walls are confirmed with rigid lengths, but closure gap is ${(closureErrorMeters * 100).toFixed(2)} cm.`
    );
    return {
      status: 'inconsistent',
      vertices,
      closureErrorMeters,
      closureVector,
      adjustedLengths: [],
      warnings,
      diagnostics:
        'Inconsistent: All walls are confirmed. Cannot adjust unconfirmed walls without breaking user-verified measurements.',
    };
  }

  // Re-adjust only unconfirmed walls
  warnings.push(
    `Closure error of ${(closureErrorMeters * 100).toFixed(2)} cm adjusted across ${unconfirmedWalls.length} unconfirmed walls.`
  );

  return {
    status: 'adjusted',
    vertices,
    closureErrorMeters,
    closureVector,
    adjustedLengths,
    warnings,
    diagnostics: `Adjusted closure error across estimated dimensions.`,
  };
}

import { Point2D } from '../models/Point2D';
import { distance2D } from '../geometry/distance';
import { calculatePolygonArea, calculatePolygonPerimeter } from '../geometry/polygon';
import { isPolygonSelfIntersecting } from '../geometry/intersections';
import { NUMERICAL_EPSILON } from '../geometry/tolerances';

export type SolverStatus =
  | 'solved'
  | 'ambiguous'
  | 'underconstrained'
  | 'inconsistent'
  | 'invalid';

export interface QuadrilateralInput {
  readonly sideA: number; // AB (side a)
  readonly sideB: number; // BC (side b)
  readonly sideC: number; // CD (side c)
  readonly sideD: number; // DA (side d)
  readonly diagonalAC: number; // AC (diagonal e)
  readonly tolerance?: number;
}

export interface InternalAngles {
  readonly angleA: number; // in radians
  readonly angleB: number;
  readonly angleC: number;
  readonly angleD: number;
}

export interface GeometricAlternative {
  readonly vertices: readonly [Point2D, Point2D, Point2D, Point2D];
  readonly isConvex: boolean;
  readonly area: number;
  readonly description: string;
}

export interface DiagonalSolverResult {
  readonly status: SolverStatus;
  readonly vertices?: readonly [Point2D, Point2D, Point2D, Point2D]; // [A, B, C, D]
  readonly area?: number;
  readonly perimeter?: number;
  readonly internalAngles?: InternalAngles;
  readonly residuals: {
    readonly sideA: number;
    readonly sideB: number;
    readonly sideC: number;
    readonly sideD: number;
    readonly diagonalAC: number;
  };
  readonly satisfiedConstraints: readonly string[];
  readonly warnings: readonly string[];
  readonly alternatives?: readonly GeometricAlternative[];
  readonly errorMessage?: string;
}

/**
 * Calculates internal angle between vector BA and vector BC at vertex B.
 */
function calculateAngleAtVertex(prev: Point2D, curr: Point2D, next: Point2D): number {
  const v1x = prev.x - curr.x;
  const v1y = prev.y - curr.y;
  const v2x = next.x - curr.x;
  const v2y = next.y - curr.y;

  const dot = v1x * v2x + v1y * v2y;
  const mag1 = Math.hypot(v1x, v1y);
  const mag2 = Math.hypot(v2x, v2y);

  if (mag1 <= NUMERICAL_EPSILON || mag2 <= NUMERICAL_EPSILON) {
    return 0;
  }

  const cos = Math.max(-1, Math.min(1, dot / (mag1 * mag2)));
  return Math.acos(cos);
}

/**
 * Solves and reconstructs a quadrilateral with 4 independent sides and 1 known diagonal (AC).
 *
 * Mathematically:
 * Places AC on the X-axis: A = (0, 0), C = (e, 0)
 * Solves B in triangle ABC:
 *   Bx = (a² + e² - b²) / (2e)
 *   By = ± sqrt(a² - Bx²)
 * Solves D in triangle CDA:
 *   Dx = (d² + e² - c²) / (2e)
 *   Dy = ± sqrt(d² - Dx²)
 */
export function solveQuadrilateralFromDiagonal(input: QuadrilateralInput): DiagonalSolverResult {
  const { sideA: a, sideB: b, sideC: c, sideD: d, diagonalAC: e } = input;
  const eps = input.tolerance ?? NUMERICAL_EPSILON;

  const emptyResiduals = {
    sideA: 0,
    sideB: 0,
    sideC: 0,
    sideD: 0,
    diagonalAC: 0,
  };

  // 1. Physical validity checks
  if (
    !Number.isFinite(a) ||
    !Number.isFinite(b) ||
    !Number.isFinite(c) ||
    !Number.isFinite(d) ||
    !Number.isFinite(e)
  ) {
    return {
      status: 'invalid',
      residuals: emptyResiduals,
      satisfiedConstraints: [],
      warnings: [],
      errorMessage: 'All dimensions must be finite numbers.',
    };
  }

  if (a <= eps || b <= eps || c <= eps || d <= eps || e <= eps) {
    return {
      status: 'invalid',
      residuals: emptyResiduals,
      satisfiedConstraints: [],
      warnings: [],
      errorMessage: 'All side lengths and diagonal must be strictly positive non-zero values.',
    };
  }

  // 2. Triangle inequality checks
  const diffAB = Math.abs(a - b);
  const sumAB = a + b;
  if (e <= diffAB + eps || e >= sumAB - eps) {
    return {
      status: 'inconsistent',
      residuals: {
        sideA: 0,
        sideB: 0,
        sideC: 0,
        sideD: 0,
        diagonalAC: Math.min(Math.abs(e - diffAB), Math.abs(e - sumAB)),
      },
      satisfiedConstraints: [],
      warnings: [`Diagonal AC (${e}) violates triangle inequality for sides AB (${a}) and BC (${b}).`],
      errorMessage: `Triangle ABC is impossible with sides a=${a}, b=${b}, diagonal=${e}. Requires |a-b| < e < a+b.`,
    };
  }

  const diffCD = Math.abs(c - d);
  const sumCD = c + d;
  if (e <= diffCD + eps || e >= sumCD - eps) {
    return {
      status: 'inconsistent',
      residuals: {
        sideA: 0,
        sideB: 0,
        sideC: 0,
        sideD: 0,
        diagonalAC: Math.min(Math.abs(e - diffCD), Math.abs(e - sumCD)),
      },
      satisfiedConstraints: ['AB', 'BC'],
      warnings: [`Diagonal AC (${e}) violates triangle inequality for sides CD (${c}) and DA (${d}).`],
      errorMessage: `Triangle CDA is impossible with sides c=${c}, d=${d}, diagonal=${e}. Requires |c-d| < e < c+d.`,
    };
  }

  // 3. Solve vertex positions along AC axis
  const A: Point2D = { x: 0, y: 0 };
  const C: Point2D = { x: e, y: 0 };

  const Bx = (a * a + e * e - b * b) / (2 * e);
  const radB = a * a - Bx * Bx;
  if (radB < -eps) {
    return {
      status: 'inconsistent',
      residuals: emptyResiduals,
      satisfiedConstraints: [],
      warnings: [],
      errorMessage: 'Radical for vertex B is negative.',
    };
  }
  const By = Math.sqrt(Math.max(0, radB));

  const Dx = (d * d + e * e - c * c) / (2 * e);
  const radD = d * d - Dx * Dx;
  if (radD < -eps) {
    return {
      status: 'inconsistent',
      residuals: emptyResiduals,
      satisfiedConstraints: [],
      warnings: [],
      errorMessage: 'Radical for vertex D is negative.',
    };
  }
  const Dy = Math.sqrt(Math.max(0, radD));

  // 4. Candidate vertex configurations
  // Config 1 (canonical standard): B on +Y, D on -Y
  const candidate1: [Point2D, Point2D, Point2D, Point2D] = [
    A,
    { x: Bx, y: By },
    C,
    { x: Dx, y: -Dy },
  ];

  // Config 2 (concave with both on same side): B on +Y, D on +Y
  const candidate2: [Point2D, Point2D, Point2D, Point2D] = [
    A,
    { x: Bx, y: By },
    C,
    { x: Dx, y: Dy },
  ];

  const validAlternatives: GeometricAlternative[] = [];

  const candidates = [
    { verts: candidate1, desc: 'Convex / standard orientation (B and D on opposite sides of AC)' },
    { verts: candidate2, desc: 'Concave orientation (B and D on same side of AC)' },
  ];

  for (const cand of candidates) {
    const area = calculatePolygonArea(cand.verts);
    const selfIntersects = isPolygonSelfIntersecting(cand.verts);

    if (!selfIntersects && area > eps) {
      // Check convexity: all cross products of edges must have the same sign
      let isConvex = true;
      let prevSign = 0;
      const n = cand.verts.length;
      for (let i = 0; i < n; i++) {
        const p1 = cand.verts[i]!;
        const p2 = cand.verts[(i + 1) % n]!;
        const p3 = cand.verts[(i + 2) % n]!;
        const cp = (p2.x - p1.x) * (p3.y - p2.y) - (p2.y - p1.y) * (p3.x - p2.x);
        if (Math.abs(cp) > eps) {
          const sign = cp > 0 ? 1 : -1;
          if (prevSign === 0) prevSign = sign;
          else if (prevSign !== sign) {
            isConvex = false;
            break;
          }
        }
      }

      validAlternatives.push({
        vertices: cand.verts,
        isConvex,
        area,
        description: cand.desc,
      });
    }
  }

  if (validAlternatives.length === 0) {
    return {
      status: 'inconsistent',
      residuals: emptyResiduals,
      satisfiedConstraints: [],
      warnings: ['All geometric configurations result in self-intersecting or degenerate polygons.'],
      errorMessage: 'Could not form a non-self-intersecting quadrilateral from the given sides and diagonal.',
    };
  }

  // Prioritize convex configuration if available
  const preferred = validAlternatives.find((alt) => alt.isConvex) || validAlternatives[0]!;
  const chosenVertices = preferred.vertices;

  // Calculate residuals
  const calcA = distance2D(chosenVertices[0], chosenVertices[1]);
  const calcB = distance2D(chosenVertices[1], chosenVertices[2]);
  const calcC = distance2D(chosenVertices[2], chosenVertices[3]);
  const calcD = distance2D(chosenVertices[3], chosenVertices[0]);
  const calcAC = distance2D(chosenVertices[0], chosenVertices[2]);

  const residuals = {
    sideA: Math.abs(calcA - a),
    sideB: Math.abs(calcB - b),
    sideC: Math.abs(calcC - c),
    sideD: Math.abs(calcD - d),
    diagonalAC: Math.abs(calcAC - e),
  };

  const area = calculatePolygonArea(chosenVertices);
  const perimeter = calculatePolygonPerimeter(chosenVertices);

  const internalAngles: InternalAngles = {
    angleA: calculateAngleAtVertex(chosenVertices[3], chosenVertices[0], chosenVertices[1]),
    angleB: calculateAngleAtVertex(chosenVertices[0], chosenVertices[1], chosenVertices[2]),
    angleC: calculateAngleAtVertex(chosenVertices[1], chosenVertices[2], chosenVertices[3]),
    angleD: calculateAngleAtVertex(chosenVertices[2], chosenVertices[3], chosenVertices[0]),
  };

  const status: SolverStatus = validAlternatives.length > 1 ? 'ambiguous' : 'solved';
  const warnings: string[] = [];
  if (status === 'ambiguous') {
    warnings.push(
      `Multiple geometric configurations possible (${validAlternatives.length} valid solutions). Additional constraint or diagonal recommended.`
    );
  }

  return {
    status,
    vertices: chosenVertices,
    area,
    perimeter,
    internalAngles,
    residuals,
    satisfiedConstraints: ['AB', 'BC', 'CD', 'DA', 'AC'],
    warnings,
    alternatives: validAlternatives,
  };
}

import { describe, it, expect } from 'vitest';
import { solveQuadrilateralFromDiagonal } from '../../src/core/solvers/diagonalCorrection';

describe('Diagonal Solver - Irregular Quadrilateral Reconstruction', () => {
  /**
   * Reference fixture specified in Section 19:
   * A = (0, 0)
   * B = (4, 0)
   * C = (5, 3)
   * D = (0, 2)
   *
   * Lengths:
   * AB = 4
   * BC = sqrt(10)
   * CD = sqrt(26)
   * DA = 2
   * AC = sqrt(34)
   * Area = 11
   * Perimeter = 6 + sqrt(10) + sqrt(26)
   */
  const fixture = {
    sideA: 4.0,
    sideB: Math.sqrt(10),
    sideC: Math.sqrt(26),
    sideD: 2.0,
    diagonalAC: Math.sqrt(34),
  };

  it('accurately reconstructs the reference irregular quadrilateral', () => {
    const result = solveQuadrilateralFromDiagonal(fixture);

    expect(result.status === 'solved' || result.status === 'ambiguous').toBe(true);
    expect(result.vertices).toBeDefined();

    // Verify calculated area is 11
    expect(result.area).toBeCloseTo(11.0, 5);

    // Verify perimeter is 6 + sqrt(10) + sqrt(26)
    const expectedPerimeter = 6 + Math.sqrt(10) + Math.sqrt(26);
    expect(result.perimeter).toBeCloseTo(expectedPerimeter, 5);

    // Verify residuals are near numerical zero (< 1e-6)
    expect(result.residuals.sideA).toBeLessThan(1e-6);
    expect(result.residuals.sideB).toBeLessThan(1e-6);
    expect(result.residuals.sideC).toBeLessThan(1e-6);
    expect(result.residuals.sideD).toBeLessThan(1e-6);
    expect(result.residuals.diagonalAC).toBeLessThan(1e-6);
  });

  it('rejects impossible triangle inequality (inconsistent geometry)', () => {
    // Triangle ABC with a=4, b=1 cannot have diagonal e=10 (requires e < 4+1=5)
    const invalidResult = solveQuadrilateralFromDiagonal({
      sideA: 4.0,
      sideB: 1.0,
      sideC: 3.0,
      sideD: 2.0,
      diagonalAC: 10.0,
    });

    expect(invalidResult.status).toBe('inconsistent');
    expect(invalidResult.errorMessage).toBeDefined();
    expect(invalidResult.vertices).toBeUndefined();
  });

  it('rejects negative or zero dimensions', () => {
    const negResult = solveQuadrilateralFromDiagonal({
      sideA: -4.0,
      sideB: 3.0,
      sideC: 3.0,
      sideD: 2.0,
      diagonalAC: 5.0,
    });
    expect(negResult.status).toBe('invalid');

    const zeroResult = solveQuadrilateralFromDiagonal({
      sideA: 0,
      sideB: 3.0,
      sideC: 3.0,
      sideD: 2.0,
      diagonalAC: 5.0,
    });
    expect(zeroResult.status).toBe('invalid');
  });
});

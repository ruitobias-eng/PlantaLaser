import { describe, it, expect } from 'vitest';
import { createRectangleRoom } from '../../src/core/templates/rectangle';
import { createLShapeRoom } from '../../src/core/templates/lShape';
import { validateRoomGeometry } from '../../src/core/solvers/geometryValidation';

describe('Parametric Templates Tests', () => {
  it('instantiates default rectangle room with area 12 m² and perimeter 14 m', () => {
    const rectRoom = createRectangleRoom({ widthMeters: 4.0, lengthMeters: 3.0 });
    const validation = validateRoomGeometry(rectRoom);

    expect(validation.isValid).toBe(true);
    expect(validation.calculatedArea).toBeCloseTo(12.0, 5);
    expect(validation.calculatedPerimeter).toBeCloseTo(14.0, 5);
    expect(rectRoom.walls.length).toBe(4);
    expect(rectRoom.diagonals[0]!.lengthMeters).toBeCloseTo(5.0, 5);
  });

  it('instantiates default L-shape room with area 16 m² and perimeter 18 m', () => {
    const lRoom = createLShapeRoom({
      totalWidthMeters: 5.0,
      totalLengthMeters: 4.0,
      cutoutWidthMeters: 2.0,
      cutoutLengthMeters: 2.0,
    });
    const validation = validateRoomGeometry(lRoom);

    expect(validation.isValid).toBe(true);
    expect(validation.calculatedArea).toBeCloseTo(16.0, 5);
    expect(validation.calculatedPerimeter).toBeCloseTo(18.0, 5);
    expect(lRoom.walls.length).toBe(6);
  });

  it('rejects cutout larger than room bounds', () => {
    expect(() =>
      createLShapeRoom({
        totalWidthMeters: 5.0,
        totalLengthMeters: 4.0,
        cutoutWidthMeters: 6.0, // Invalid: larger than totalWidth
        cutoutLengthMeters: 2.0,
      })
    ).toThrow();
  });
});

import { describe, it, expect } from 'vitest';
import {
  degToRad,
  radToDeg,
  normalizeAngleRad,
  recalculatePolygonFromLengths,
  PolygonWallDefinition,
  getPolygonOrientation,
  projectToFloorPlane,
  unprojectFromFloorPlane,
  addVector3,
  subtractVector3,
  dotProduct3,
  crossProduct3,
  magnitude3,
  normalizeVector3,
  triangulatePolygon,
  evaluateMeasurementQuality,
  CalibrationSample,
  instantiateTemplate,
} from '../../src/core';

describe('Solvers, Vectors, Angles and Calibration Extended Tests', () => {
  it('tests angle conversion and normalization', () => {
    expect(degToRad(180)).toBeCloseTo(Math.PI, 6);
    expect(radToDeg(Math.PI)).toBeCloseTo(180, 6);
    expect(normalizeAngleRad(2.5 * Math.PI)).toBeCloseTo(0.5 * Math.PI, 6);
    expect(normalizeAngleRad(-0.5 * Math.PI)).toBeCloseTo(1.5 * Math.PI, 6);
  });

  it('tests 3D vector operations', () => {
    const v1 = { x: 1, y: 2, z: 3 };
    const v2 = { x: 4, y: 5, z: 6 };

    expect(addVector3(v1, v2)).toEqual({ x: 5, y: 7, z: 9 });
    expect(subtractVector3(v2, v1)).toEqual({ x: 3, y: 3, z: 3 });
    expect(dotProduct3(v1, v2)).toBe(1 * 4 + 2 * 5 + 3 * 6); // 32
    expect(magnitude3({ x: 3, y: 4, z: 0 })).toBe(5);

    const cp = crossProduct3({ x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 });
    expect(cp).toEqual({ x: 0, y: 0, z: 1 });

    const norm = normalizeVector3({ x: 0, y: 5, z: 0 });
    expect(norm).toEqual({ x: 0, y: 1, z: 0 });
  });

  it('tests 2D-3D floor plane projection and unprojection', () => {
    const pt3d = { x: 2.5, y: 1.2, z: -4.8 };
    const pt2d = projectToFloorPlane(pt3d);
    expect(pt2d).toEqual({ x: 2.5, y: -4.8 });

    const reconstructed = unprojectFromFloorPlane(pt2d, 1.2);
    expect(reconstructed).toEqual(pt3d);
  });

  it('tests polygon orientation detection', () => {
    const ccw = [
      { x: 0, y: 0 },
      { x: 4, y: 0 },
      { x: 4, y: 3 },
      { x: 0, y: 3 },
    ];
    expect(getPolygonOrientation(ccw)).toBe('counterclockwise');

    const cw = [
      { x: 0, y: 0 },
      { x: 0, y: 3 },
      { x: 4, y: 3 },
      { x: 4, y: 0 },
    ];
    expect(getPolygonOrientation(cw)).toBe('clockwise');
  });

  it('tests polygon triangulation', () => {
    const quad = [
      { x: 0, y: 0 },
      { x: 4, y: 0 },
      { x: 4, y: 3 },
      { x: 0, y: 3 },
    ];
    const tris = triangulatePolygon(quad);
    expect(tris.length).toBe(2);
  });

  it('tests polygon closure solver with confirmed vs unconfirmed walls', () => {
    // 4 walls forming 4x3 rectangle
    const walls: PolygonWallDefinition[] = [
      { id: 'w1', lengthMeters: 4.0, isConfirmed: true },
      { id: 'w2', lengthMeters: 3.0, isConfirmed: true },
      { id: 'w3', lengthMeters: 4.0, isConfirmed: true },
      { id: 'w4', lengthMeters: 3.0, isConfirmed: true },
    ];

    const closed = recalculatePolygonFromLengths(walls);
    expect(closed.status).toBe('closed');
    expect(closed.closureErrorMeters).toBeLessThan(0.005);

    // Contradictory confirmed wall (w3 measured 4.5m, but rectangle geometry requires 4m)
    const inconsistentWalls: PolygonWallDefinition[] = [
      { id: 'w1', lengthMeters: 4.0, isConfirmed: true },
      { id: 'w2', lengthMeters: 3.0, isConfirmed: true },
      { id: 'w3', lengthMeters: 4.5, isConfirmed: true },
      { id: 'w4', lengthMeters: 3.0, isConfirmed: true },
    ];
    const inconsistent = recalculatePolygonFromLengths(inconsistentWalls);
    expect(inconsistent.status).toBe('inconsistent');
    expect(inconsistent.diagnostics).toContain('Inconsistent: All walls are confirmed');
  });

  it('tests calibration and quality evaluation', () => {
    const samples: CalibrationSample[] = [
      { referenceMeters: 2.0, measuredMeters: 1.98, absoluteErrorMeters: 0.02, relativeErrorPercent: 1.0, timestamp: 1 },
      { referenceMeters: 3.0, measuredMeters: 2.97, absoluteErrorMeters: 0.03, relativeErrorPercent: 1.0, timestamp: 2 },
      { referenceMeters: 4.0, measuredMeters: 3.96, absoluteErrorMeters: 0.04, relativeErrorPercent: 1.0, timestamp: 3 },
    ];
    const evalResult = evaluateMeasurementQuality(samples);
    expect(evalResult.sampleCount).toBe(3);
    expect(evalResult.isCalibrationRecommended).toBe(true);
    expect(evalResult.suggestedCorrectionFactor).toBeGreaterThan(1.0);
  });

  it('instantiates template from registry', () => {
    const rect = instantiateTemplate('rectangle', { widthMeters: 4, lengthMeters: 3 });
    expect(rect.name).toBe('Sala Retangular');
    expect(rect.walls.length).toBe(4);

    const lRoom = instantiateTemplate('l_shape');
    expect(lRoom.walls.length).toBe(6);
  });
});

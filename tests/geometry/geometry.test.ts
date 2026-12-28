import { describe, it, expect } from 'vitest';
import {
  distance2D,
  distance3D,
  horizontalDistance,
  verticalDistance,
  calculatePolygonArea,
  calculatePolygonPerimeter,
  calculatePolygonCentroid,
  isPolygonSelfIntersecting,
  rotateVector2,
  addVector2,
  scaleVector2,
} from '../../src/core';

describe('Geometry 2D & 3D Fundamental Tests', () => {
  it('solves 3x4 m rectangle with area 12 m², perimeter 14 m and diagonal 5 m', () => {
    const rect = [
      { x: 0, y: 0 },
      { x: 4, y: 0 },
      { x: 4, y: 3 },
      { x: 0, y: 3 },
    ];
    expect(calculatePolygonArea(rect)).toBeCloseTo(12.0, 6);
    expect(calculatePolygonPerimeter(rect)).toBeCloseTo(14.0, 6);
    expect(distance2D(rect[0]!, rect[2]!)).toBeCloseTo(5.0, 6);
    const centroid = calculatePolygonCentroid(rect);
    expect(centroid.x).toBeCloseTo(2.0, 6);
    expect(centroid.y).toBeCloseTo(1.5, 6);
  });

  it('solves 4x4 m square with area 16 m², perimeter 16 m and diagonal 4*sqrt(2) m', () => {
    const square = [
      { x: 0, y: 0 },
      { x: 4, y: 0 },
      { x: 4, y: 4 },
      { x: 0, y: 4 },
    ];
    expect(calculatePolygonArea(square)).toBeCloseTo(16.0, 6);
    expect(calculatePolygonPerimeter(square)).toBeCloseTo(16.0, 6);
    expect(distance2D(square[0]!, square[2]!)).toBeCloseTo(4 * Math.SQRT2, 6);
  });

  it('solves 3-4-5 right triangle with area 6 m² and perimeter 12 m', () => {
    const tri = [
      { x: 0, y: 0 },
      { x: 4, y: 0 },
      { x: 0, y: 3 },
    ];
    expect(calculatePolygonArea(tri)).toBeCloseTo(6.0, 6);
    expect(calculatePolygonPerimeter(tri)).toBeCloseTo(12.0, 6);
  });

  it('solves L-shape 5x4 m with 2x2 m cutout (area 16 m², perimeter 18 m)', () => {
    const lShape = [
      { x: 0, y: 0 },
      { x: 5, y: 0 },
      { x: 5, y: 2 },
      { x: 3, y: 2 },
      { x: 3, y: 4 },
      { x: 0, y: 4 },
    ];
    expect(calculatePolygonArea(lShape)).toBeCloseTo(16.0, 6);
    expect(calculatePolygonPerimeter(lShape)).toBeCloseTo(18.0, 6);
  });

  it('calculates 3D AR distances for A(0,0,0) and B(3,4,0)', () => {
    const a = { x: 0, y: 0, z: 0 };
    const b = { x: 3, y: 4, z: 0 };

    expect(distance3D(a, b)).toBeCloseTo(5.0, 6);
    expect(horizontalDistance(a, b)).toBeCloseTo(3.0, 6);
    expect(verticalDistance(a, b)).toBeCloseTo(4.0, 6);
  });

  describe('Geometric Invariance Properties', () => {
    const shape = [
      { x: 1, y: 2 },
      { x: 6, y: 2 },
      { x: 6, y: 5 },
      { x: 3, y: 5 },
      { x: 1, y: 4 },
    ];
    const originalArea = calculatePolygonArea(shape);
    const originalPerimeter = calculatePolygonPerimeter(shape);

    it('verifies area and perimeter translation invariance', () => {
      const shift = { x: 15.3, y: -8.7 };
      const translated = shape.map((p) => addVector2(p, shift));
      expect(calculatePolygonArea(translated)).toBeCloseTo(originalArea, 6);
      expect(calculatePolygonPerimeter(translated)).toBeCloseTo(originalPerimeter, 6);
    });

    it('verifies area and perimeter rotation invariance', () => {
      const angle = Math.PI / 3; // 60 degrees
      const rotated = shape.map((p) => rotateVector2(p, angle));
      expect(calculatePolygonArea(rotated)).toBeCloseTo(originalArea, 6);
      expect(calculatePolygonPerimeter(rotated)).toBeCloseTo(originalPerimeter, 6);
    });

    it('verifies linear scale k multiplies lengths by k and area by k²', () => {
      const k = 2.5;
      const scaled = shape.map((p) => scaleVector2(p, k));
      expect(calculatePolygonArea(scaled)).toBeCloseTo(originalArea * k * k, 6);
      expect(calculatePolygonPerimeter(scaled)).toBeCloseTo(originalPerimeter * k, 6);
    });
  });

  describe('Invalid and Degenerate Cases', () => {
    it('detects self-intersecting bowtie polygon', () => {
      const bowtie = [
        { x: 0, y: 0 },
        { x: 4, y: 4 },
        { x: 4, y: 0 },
        { x: 0, y: 4 },
      ];
      expect(isPolygonSelfIntersecting(bowtie)).toBe(true);
    });

    it('returns zero area for colinear degenerate polygon', () => {
      const colinear = [
        { x: 0, y: 0 },
        { x: 2, y: 2 },
        { x: 4, y: 4 },
      ];
      expect(calculatePolygonArea(colinear)).toBeCloseTo(0, 6);
    });
  });
});

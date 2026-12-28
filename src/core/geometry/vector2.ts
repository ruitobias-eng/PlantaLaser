import { Point2D } from '../models/Point2D';
import { NUMERICAL_EPSILON } from './tolerances';

export function addVector2(a: Point2D, b: Point2D): Point2D {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function subtractVector2(a: Point2D, b: Point2D): Point2D {
  return { x: a.x - b.x, y: a.y - b.y };
}

export function scaleVector2(v: Point2D, factor: number): Point2D {
  return { x: v.x * factor, y: v.y * factor };
}

export function dotProduct2(a: Point2D, b: Point2D): number {
  return a.x * b.x + a.y * b.y;
}

export function crossProduct2(a: Point2D, b: Point2D): number {
  return a.x * b.y - a.y * b.x;
}

export function magnitude2(v: Point2D): number {
  return Math.hypot(v.x, v.y);
}

export function normalizeVector2(v: Point2D): Point2D {
  const mag = Math.hypot(v.x, v.y);
  if (mag <= NUMERICAL_EPSILON) {
    throw new Error('Cannot normalize zero-length 2D vector');
  }
  return { x: v.x / mag, y: v.y / mag };
}

export function rotateVector2(v: Point2D, angleRad: number): Point2D {
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  return {
    x: v.x * cos - v.y * sin,
    y: v.x * sin + v.y * cos,
  };
}

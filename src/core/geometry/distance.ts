import { Point2D } from '../models/Point2D';
import { Point3D } from '../models/Point3D';

export function distance2D(p1: Point2D, p2: Point2D): number {
  return Math.hypot(p2.x - p1.x, p2.y - p1.y);
}

export function distance3D(p1: Point3D, p2: Point3D): number {
  return Math.hypot(p2.x - p1.x, p2.y - p1.y, p2.z - p1.z);
}

/**
 * Calculates horizontal distance in AR coordinate system.
 * Assumes gravity-aligned system where Y is the vertical axis.
 * dh = sqrt(dx² + dz²)
 */
export function horizontalDistance(p1: Point3D, p2: Point3D): number {
  return Math.hypot(p2.x - p1.x, p2.z - p1.z);
}

/**
 * Calculates vertical distance in AR coordinate system.
 * Assumes gravity-aligned system where Y is the vertical axis.
 * dv = abs(dy)
 */
export function verticalDistance(p1: Point3D, p2: Point3D): number {
  return Math.abs(p2.y - p1.y);
}

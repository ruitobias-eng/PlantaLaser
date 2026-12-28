import { Point3D } from '../models/Point3D';
import { NUMERICAL_EPSILON } from './tolerances';

export function addVector3(a: Point3D, b: Point3D): Point3D {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}

export function subtractVector3(a: Point3D, b: Point3D): Point3D {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

export function scaleVector3(v: Point3D, factor: number): Point3D {
  return { x: v.x * factor, y: v.y * factor, z: v.z * factor };
}

export function dotProduct3(a: Point3D, b: Point3D): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function crossProduct3(a: Point3D, b: Point3D): Point3D {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

export function magnitude3(v: Point3D): number {
  return Math.hypot(v.x, v.y, v.z);
}

export function normalizeVector3(v: Point3D): Point3D {
  const mag = magnitude3(v);
  if (mag <= NUMERICAL_EPSILON) {
    throw new Error('Cannot normalize zero-length 3D vector');
  }
  return { x: v.x / mag, y: v.y / mag, z: v.z / mag };
}

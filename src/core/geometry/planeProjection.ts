import { Point2D } from '../models/Point2D';
import { Point3D } from '../models/Point3D';

/**
 * Projects a 3D gravity-aligned point onto a horizontal 2D plane.
 * In typical AR conventions (Y vertical), X represents lateral and -Z represents forward.
 * We map (X, Z) to (x, y) for 2D architectural plan projection.
 */
export function projectToFloorPlane(point3d: Point3D): Point2D {
  return {
    x: point3d.x,
    y: point3d.z,
  };
}

/**
 * Reconstructs a 3D point given 2D floor coordinates and a specified elevation Y.
 */
export function unprojectFromFloorPlane(point2d: Point2D, elevationY: number = 0): Point3D {
  return {
    x: point2d.x,
    y: elevationY,
    z: point2d.y,
  };
}

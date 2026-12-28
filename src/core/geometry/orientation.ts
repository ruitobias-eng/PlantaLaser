import { Point2D } from '../models/Point2D';
import { calculateSignedPolygonArea } from './polygon';
import { NUMERICAL_EPSILON } from './tolerances';

export type PolygonOrientation = 'clockwise' | 'counterclockwise' | 'degenerate';

export function getPolygonOrientation(vertices: readonly Point2D[]): PolygonOrientation {
  const signedArea = calculateSignedPolygonArea(vertices);
  if (Math.abs(signedArea) <= NUMERICAL_EPSILON) {
    return 'degenerate';
  }
  return signedArea > 0 ? 'counterclockwise' : 'clockwise';
}

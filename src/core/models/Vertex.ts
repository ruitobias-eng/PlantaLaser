import { Point2D } from './Point2D';
import { GeometryConstraint } from './GeometryConstraint';

export interface Vertex {
  readonly id: string;
  readonly position: Point2D;
  readonly constraints?: readonly GeometryConstraint[];
}

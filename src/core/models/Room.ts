import { Vertex } from './Vertex';
import { Wall, MeasurementStatus } from './Wall';
import { Opening } from './Opening';
import { Measurement } from './Measurement';
import { GeometryConstraint } from './GeometryConstraint';

export interface DiagonalMeasurement {
  readonly id: string;
  readonly startVertexId: string;
  readonly endVertexId: string;
  readonly lengthMeters: number;
  readonly confirmed: boolean;
  readonly uncertainty?: number;
}

export interface Room {
  readonly id: string;
  readonly name: string;
  readonly vertices: readonly Vertex[];
  readonly walls: readonly Wall[];
  readonly openings: readonly Opening[];
  readonly diagonals: readonly DiagonalMeasurement[];
  readonly measurements: readonly Measurement[];
  readonly constraints: readonly GeometryConstraint[];
  readonly geometryStatus: MeasurementStatus;
}

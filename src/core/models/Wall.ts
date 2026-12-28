export type MeasurementStatus =
  | 'estimated'
  | 'partiallyMeasured'
  | 'measured'
  | 'underconstrained'
  | 'inconsistent'
  | 'validated';

export interface Wall {
  readonly id: string;
  readonly startVertexId: string;
  readonly endVertexId: string;
  readonly thicknessMeters: number;
  readonly heightMeters?: number;
  readonly measurementId?: string;
  readonly measurementStatus: MeasurementStatus;
}

export type ConstraintType =
  | 'fixed_position'
  | 'fixed_length'
  | 'fixed_angle'
  | 'orthogonal'
  | 'horizontal'
  | 'vertical'
  | 'parallel'
  | 'perpendicular';

export interface GeometryConstraint {
  readonly id: string;
  readonly type: ConstraintType;
  readonly targetIds: readonly string[];
  readonly value?: number;
  readonly tolerance?: number;
  readonly isStrict: boolean;
}

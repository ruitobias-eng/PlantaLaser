export type QuantityKind = 'length' | 'area' | 'volume' | 'angle';

export type MeasurementSource =
  | 'template'
  | 'manual'
  | 'voice'
  | 'ar'
  | 'laser'
  | 'photo'
  | 'calculated'
  | 'imported';

export type QualityStatus = 'raw' | 'confirmed' | 'adjusted' | 'rejected';

export interface Measurement {
  readonly id: string;
  readonly targetId: string;
  readonly quantityKind: QuantityKind;
  readonly originalValue: number;
  readonly originalUnit: string;
  readonly canonicalValue: number;
  readonly canonicalUnit: string;
  readonly source: MeasurementSource;
  readonly timestamp: number;
  readonly confirmed: boolean;
  readonly sessionId?: string;
  readonly deviceId?: string;
  readonly qualityStatus: QualityStatus;
  readonly uncertainty?: number;
}

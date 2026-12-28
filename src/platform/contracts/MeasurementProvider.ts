import { MeasurementSource } from '../../core/models/Measurement';

export interface MeasurementProvider {
  readonly source: MeasurementSource;
  readonly isConnected: boolean;
  initialize(): Promise<boolean>;
  terminate(): Promise<void>;
}

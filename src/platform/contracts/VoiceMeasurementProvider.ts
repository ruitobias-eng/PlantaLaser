import { Measurement } from '../../core/models/Measurement';
import { MeasurementProvider } from './MeasurementProvider';

export interface VoiceMeasurementCandidate {
  readonly rawTranscript: string;
  readonly canonicalMeters: number;
  readonly confidence: number;
  readonly requiresConfirmation: boolean;
}

export interface VoiceMeasurementProvider extends MeasurementProvider {
  readonly source: 'voice';
  startListening(): Promise<void>;
  stopListening(): Promise<VoiceMeasurementCandidate>;
  confirmMeasurement(candidate: VoiceMeasurementCandidate, targetId: string): Measurement;
}

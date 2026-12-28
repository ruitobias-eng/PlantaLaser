import {
  VoiceMeasurementProvider,
  VoiceMeasurementCandidate,
} from '../contracts/VoiceMeasurementProvider';
import { Measurement } from '../../core/models/Measurement';
import { parseVoiceMeasurement } from '../../core/measurements/voiceParser';

export class MockVoiceMeasurementProvider implements VoiceMeasurementProvider {
  readonly source = 'voice';
  public isConnected = false;
  private cannedTranscript = 'três metros e oitenta e um centímetros';

  setCannedTranscript(transcript: string): void {
    this.cannedTranscript = transcript;
  }

  async initialize(): Promise<boolean> {
    this.isConnected = true;
    return true;
  }

  async terminate(): Promise<void> {
    this.isConnected = false;
  }

  async startListening(): Promise<void> {
    // Simulated listening start
  }

  async stopListening(): Promise<VoiceMeasurementCandidate> {
    const parsed = parseVoiceMeasurement(this.cannedTranscript);
    return {
      rawTranscript: parsed.rawTranscript,
      canonicalMeters: parsed.canonicalMeters,
      confidence: parsed.confidence,
      requiresConfirmation: parsed.requiresConfirmation,
    };
  }

  confirmMeasurement(candidate: VoiceMeasurementCandidate, targetId: string): Measurement {
    return {
      id: `meas-voice-${Date.now()}`,
      targetId,
      quantityKind: 'length',
      originalValue: candidate.canonicalMeters,
      originalUnit: 'm',
      canonicalValue: candidate.canonicalMeters,
      canonicalUnit: 'm',
      source: 'voice',
      timestamp: Date.now(),
      confirmed: true,
      qualityStatus: 'confirmed',
      uncertainty: 0.005,
    };
  }
}

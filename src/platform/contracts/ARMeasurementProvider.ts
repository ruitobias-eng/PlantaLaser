import { Point3D } from '../../core/models/Point3D';
import { Measurement } from '../../core/models/Measurement';
import { MeasurementProvider } from './MeasurementProvider';

export type ARMeasurementMode =
  | 'distance'
  | 'horizontal'
  | 'vertical'
  | 'diagonal'
  | 'area'
  | 'perimeter'
  | 'room'
  | 'opening'
  | 'volume';

export type ARTrackingState = 'tracking' | 'limited' | 'lost';

export interface ARCompatibility {
  readonly isSupported: boolean;
  readonly isARCoreInstalled: boolean;
  readonly depthAvailable: boolean;
  readonly message?: string;
}

export interface ARPointCapture {
  readonly sessionId: string;
  readonly point: Point3D;
  readonly trackingState: ARTrackingState;
  readonly confidence: number; // 0.0 to 1.0
  readonly timestamp: number;
}

export interface ARMeasurementProvider extends MeasurementProvider {
  readonly source: 'ar';
  checkCompatibility(): Promise<ARCompatibility>;
  requestCameraPermission(): Promise<boolean>;
  startSession(mode: ARMeasurementMode): Promise<string>;
  stopSession(sessionId: string): Promise<void>;
  cancelSession(sessionId: string): Promise<void>;
  capturePoint(sessionId: string): Promise<ARPointCapture>;
  finishMeasurement(sessionId: string, targetId: string): Promise<Measurement>;
}

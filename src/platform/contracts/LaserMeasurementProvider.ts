import { Measurement } from '../../core/models/Measurement';
import { MeasurementProvider } from './MeasurementProvider';

export interface LaserDevice {
  readonly id: string;
  readonly name: string;
  readonly rssi?: number;
  readonly isConnected: boolean;
}

export interface LaserMeasurementProvider extends MeasurementProvider {
  readonly source: 'laser';
  scanForDevices(): Promise<readonly LaserDevice[]>;
  connectDevice(deviceId: string): Promise<boolean>;
  disconnectDevice(): Promise<void>;
  triggerMeasure(targetId: string): Promise<Measurement>;
}

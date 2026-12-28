import {
  LaserMeasurementProvider,
  LaserDevice,
} from '../contracts/LaserMeasurementProvider';
import { Measurement } from '../../core/models/Measurement';

export class MockLaserProvider implements LaserMeasurementProvider {
  readonly source = 'laser';
  public isConnected = false;
  private connectedDeviceId: string | null = null;
  private isSimulatingDisconnection = false;
  private currentMeasurement = 3.81;

  setSimulateDisconnection(disconn: boolean): void {
    this.isSimulatingDisconnection = disconn;
    if (disconn) {
      this.isConnected = false;
      this.connectedDeviceId = null;
    }
  }

  setPresetMeasurement(meters: number): void {
    this.currentMeasurement = meters;
  }

  async initialize(): Promise<boolean> {
    this.isConnected = false;
    return true;
  }

  async terminate(): Promise<void> {
    this.isConnected = false;
    this.connectedDeviceId = null;
  }

  async scanForDevices(): Promise<readonly LaserDevice[]> {
    if (this.isSimulatingDisconnection) {
      return [];
    }
    return [
      { id: 'BLE-BOSCH-GLM50C', name: 'Bosch GLM 50 C (Simulado)', rssi: -62, isConnected: this.connectedDeviceId === 'BLE-BOSCH-GLM50C' },
      { id: 'BLE-LEICA-DISTO-D2', name: 'Leica Disto D2 (Simulado)', rssi: -71, isConnected: this.connectedDeviceId === 'BLE-LEICA-DISTO-D2' },
    ];
  }

  async connectDevice(deviceId: string): Promise<boolean> {
    if (this.isSimulatingDisconnection) {
      this.isConnected = false;
      return false;
    }
    this.connectedDeviceId = deviceId;
    this.isConnected = true;
    return true;
  }

  async disconnectDevice(): Promise<void> {
    this.connectedDeviceId = null;
    this.isConnected = false;
  }

  async triggerMeasure(targetId: string): Promise<Measurement> {
    if (!this.isConnected || !this.connectedDeviceId) {
      throw new Error('SIMULATION ERROR: Laser rangefinder is disconnected.');
    }

    return {
      id: `meas-laser-${Date.now()}`,
      targetId,
      quantityKind: 'length',
      originalValue: this.currentMeasurement,
      originalUnit: 'm',
      canonicalValue: this.currentMeasurement,
      canonicalUnit: 'm',
      source: 'laser',
      timestamp: Date.now(),
      confirmed: true,
      deviceId: this.connectedDeviceId,
      qualityStatus: 'confirmed',
      uncertainty: 0.0015, // 1.5 mm laser precision
    };
  }
}

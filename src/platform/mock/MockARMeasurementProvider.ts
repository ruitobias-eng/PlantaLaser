import {
  ARMeasurementProvider,
  ARMeasurementMode,
  ARPointCapture,
  ARCompatibility,
} from '../contracts/ARMeasurementProvider';
import { Point3D } from '../../core/models/Point3D';
import { Measurement } from '../../core/models/Measurement';

export type MockScenario =
  | 'distance_1m'
  | 'distance_3_81m'
  | 'height_2_70m'
  | 'room_3x4m'
  | 'room_irregular'
  | 'invalid_diagonal'
  | 'tracking_lost'
  | 'camera_denied'
  | 'ar_unavailable';

export class MockARMeasurementProvider implements ARMeasurementProvider {
  readonly source = 'ar';
  public isConnected = false;
  private scenario: MockScenario = 'distance_3_81m';
  private sessionCounter = 0;
  private activeSessions = new Set<string>();

  constructor(initialScenario: MockScenario = 'distance_3_81m') {
    this.scenario = initialScenario;
  }

  setScenario(scenario: MockScenario): void {
    this.scenario = scenario;
  }

  async initialize(): Promise<boolean> {
    if (this.scenario === 'ar_unavailable') {
      this.isConnected = false;
      return false;
    }
    this.isConnected = true;
    return true;
  }

  async terminate(): Promise<void> {
    this.isConnected = false;
    this.activeSessions.clear();
  }

  async checkCompatibility(): Promise<ARCompatibility> {
    if (this.scenario === 'ar_unavailable') {
      return {
        isSupported: false,
        isARCoreInstalled: false,
        depthAvailable: false,
        message: 'SIMULATION: Device does not support ARCore.',
      };
    }
    return {
      isSupported: true,
      isARCoreInstalled: true,
      depthAvailable: true,
      message: 'SIMULATION: Mock ARCore environment ready.',
    };
  }

  async requestCameraPermission(): Promise<boolean> {
    if (this.scenario === 'camera_denied') {
      return false;
    }
    return true;
  }

  async startSession(mode: ARMeasurementMode): Promise<string> {
    if (!this.isConnected && this.scenario !== 'ar_unavailable') {
      await this.initialize();
    }
    if (this.scenario === 'ar_unavailable') {
      throw new Error('SIMULATION ERROR: AR is not supported on this device.');
    }
    if (this.scenario === 'camera_denied') {
      throw new Error('SIMULATION ERROR: Camera permission denied.');
    }
    this.sessionCounter++;
    const sessionId = `mock-ar-session-${this.sessionCounter}-${mode}`;
    this.activeSessions.add(sessionId);
    return sessionId;
  }

  async stopSession(sessionId: string): Promise<void> {
    this.activeSessions.delete(sessionId);
  }

  async cancelSession(sessionId: string): Promise<void> {
    this.activeSessions.delete(sessionId);
  }

  async capturePoint(sessionId: string): Promise<ARPointCapture> {
    if (!this.activeSessions.has(sessionId)) {
      throw new Error(`SIMULATION ERROR: Session ${sessionId} does not exist or was cancelled.`);
    }

    if (this.scenario === 'tracking_lost') {
      return {
        sessionId,
        point: { x: 0, y: 0, z: 0 },
        trackingState: 'lost',
        confidence: 0.0,
        timestamp: Date.now(),
      };
    }

    let pt: Point3D = { x: 0, y: 0, z: 0 };
    switch (this.scenario) {
      case 'distance_1m':
        pt = { x: 1.0, y: 0, z: 0 };
        break;
      case 'distance_3_81m':
        pt = { x: 3.81, y: 0, z: 0 };
        break;
      case 'height_2_70m':
        pt = { x: 0, y: 2.70, z: 0 };
        break;
      case 'room_3x4m':
        pt = { x: 4.0, y: 0, z: 3.0 };
        break;
      default:
        pt = { x: 2.5, y: 0, z: 1.5 };
    }

    return {
      sessionId,
      point: pt,
      trackingState: 'tracking',
      confidence: 0.95,
      timestamp: Date.now(),
    };
  }

  async finishMeasurement(sessionId: string, targetId: string): Promise<Measurement> {
    if (!this.activeSessions.has(sessionId)) {
      throw new Error(`SIMULATION ERROR: Session ${sessionId} not found.`);
    }

    let value = 3.81;
    if (this.scenario === 'distance_1m') value = 1.0;
    if (this.scenario === 'height_2_70m') value = 2.70;

    this.activeSessions.delete(sessionId);

    return {
      id: `meas-mock-${Date.now()}`,
      targetId,
      quantityKind: 'length',
      originalValue: value,
      originalUnit: 'm',
      canonicalValue: value,
      canonicalUnit: 'm',
      source: 'ar',
      timestamp: Date.now(),
      confirmed: true,
      sessionId,
      deviceId: 'MOCK-AR-SURVEYOR',
      qualityStatus: 'confirmed',
      uncertainty: 0.015, // simulated 15 mm AR error margin
    };
  }
}

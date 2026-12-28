import { describe, it, expect } from 'vitest';
import { MockARMeasurementProvider } from '../../src/platform/mock/MockARMeasurementProvider';
import { MockLaserProvider } from '../../src/platform/mock/MockLaserProvider';
import { MockVoiceMeasurementProvider } from '../../src/platform/mock/MockVoiceMeasurementProvider';

describe('Platform Mocks Integration Tests', () => {
  it('exercises Mock AR Provider across scenarios', async () => {
    const arProvider = new MockARMeasurementProvider('distance_3_81m');
    const compat = await arProvider.checkCompatibility();
    expect(compat.isSupported).toBe(true);

    const sessionId = await arProvider.startSession('distance');
    expect(sessionId).toContain('mock-ar-session');

    const capture = await arProvider.capturePoint(sessionId);
    expect(capture.trackingState).toBe('tracking');
    expect(capture.point.x).toBeCloseTo(3.81, 2);

    const measurement = await arProvider.finishMeasurement(sessionId, 'wall-1');
    expect(measurement.canonicalValue).toBeCloseTo(3.81, 2);
    expect(measurement.source).toBe('ar');
  });

  it('handles simulated AR tracking loss and unavailable states', async () => {
    const lostProvider = new MockARMeasurementProvider('tracking_lost');
    const sessionId = await lostProvider.startSession('distance');
    const capture = await lostProvider.capturePoint(sessionId);
    expect(capture.trackingState).toBe('lost');

    const unavailProvider = new MockARMeasurementProvider('ar_unavailable');
    await expect(unavailProvider.startSession('distance')).rejects.toThrow();
  });

  it('exercises Mock Laser BLE Provider connect and trigger measurement', async () => {
    const laser = new MockLaserProvider();
    await laser.initialize();
    const devices = await laser.scanForDevices();
    expect(devices.length).toBeGreaterThan(0);

    const connected = await laser.connectDevice(devices[0]!.id);
    expect(connected).toBe(true);
    expect(laser.isConnected).toBe(true);

    laser.setPresetMeasurement(3.81);
    const measure = await laser.triggerMeasure('wall-front');
    expect(measure.canonicalValue).toBeCloseTo(3.81, 2);
    expect(measure.source).toBe('laser');

    await laser.disconnectDevice();
    expect(laser.isConnected).toBe(false);
    await expect(laser.triggerMeasure('wall-front')).rejects.toThrow();
  });

  it('exercises Mock Voice Provider', async () => {
    const voice = new MockVoiceMeasurementProvider();
    await voice.initialize();
    voice.setCannedTranscript('três metros e oitenta e um centímetros');

    await voice.startListening();
    const candidate = await voice.stopListening();
    expect(candidate.canonicalMeters).toBeCloseTo(3.81, 4);

    const confirmed = voice.confirmMeasurement(candidate, 'wall-side');
    expect(confirmed.canonicalValue).toBeCloseTo(3.81, 4);
    expect(confirmed.source).toBe('voice');
  });
});

import { describe, it, expect } from 'vitest';
import { parseVoiceMeasurement } from '../../src/core/measurements/voiceParser';

describe('Voice Measurement Parser Tests', () => {
  it('parses "três metros e oitenta e um centímetros" to 3.81 m', () => {
    const res = parseVoiceMeasurement('três metros e oitenta e um centímetros');
    expect(res.canonicalMeters).toBeCloseTo(3.81, 4);
    expect(res.requiresConfirmation).toBe(false);
  });

  it('parses "três vírgula oitenta e um metros" to 3.81 m', () => {
    const res = parseVoiceMeasurement('três vírgula oitenta e um metros');
    expect(res.canonicalMeters).toBeCloseTo(3.81, 4);
    expect(res.requiresConfirmation).toBe(false);
  });

  it('parses "trezentos e oitenta e um centímetros" to 3.81 m', () => {
    const res = parseVoiceMeasurement('trezentos e oitenta e um centímetros');
    expect(res.canonicalMeters).toBeCloseTo(3.81, 4);
    expect(res.requiresConfirmation).toBe(false);
  });

  it('parses "três mil oitocentos e dez milímetros" to 3.81 m', () => {
    const res = parseVoiceMeasurement('três mil oitocentos e dez milímetros');
    expect(res.canonicalMeters).toBeCloseTo(3.81, 4);
    expect(res.requiresConfirmation).toBe(false);
  });

  it('parses shorthand "três e oitenta e um" to 3.81 m with required confirmation', () => {
    const res = parseVoiceMeasurement('três e oitenta e um');
    expect(res.canonicalMeters).toBeCloseTo(3.81, 4);
    expect(res.requiresConfirmation).toBe(true); // Must require confirmation as per spec
  });
});

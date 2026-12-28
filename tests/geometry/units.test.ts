import { describe, it, expect } from 'vitest';
import {
  convertLength,
  convertArea,
  convertVolume,
  toCanonicalLength,
  fromCanonicalLength,
  parseLengthInput,
} from '../../src/core';

describe('Units and Measurement Parser Tests', () => {
  describe('Length Conversions and Roundtrips', () => {
    it('accurately converts 1 m to 1000 mm, 100 cm, 39.3701 in, 3.28084 ft', () => {
      expect(convertLength(1, 'm', 'mm')).toBeCloseTo(1000, 6);
      expect(convertLength(1, 'm', 'cm')).toBeCloseTo(100, 6);
      expect(convertLength(1, 'm', 'in')).toBeCloseTo(1 / 0.0254, 4);
      expect(convertLength(1, 'm', 'ft')).toBeCloseTo(1 / 0.3048, 4);
    });

    it('verifies round-trip identity: meters -> feet -> inches -> mm -> cm -> meters', () => {
      const originalMeters = 3.81;
      const ft = convertLength(originalMeters, 'm', 'ft');
      const inch = convertLength(ft, 'ft', 'in');
      const mm = convertLength(inch, 'in', 'mm');
      const cm = convertLength(mm, 'mm', 'cm');
      const backToMeters = convertLength(cm, 'cm', 'm');

      expect(backToMeters).toBeCloseTo(originalMeters, 6);
    });

    it('rejects negative physical length', () => {
      expect(() => toCanonicalLength(-5, 'm')).toThrow();
      expect(() => fromCanonicalLength(-2, 'cm')).toThrow();
    });
  });

  describe('Area and Volume Conversions', () => {
    it('converts 1 m² to 10000 cm² and 1000000 mm²', () => {
      expect(convertArea(1, 'm²', 'cm²')).toBeCloseTo(10000, 6);
      expect(convertArea(1, 'm²', 'mm²')).toBeCloseTo(1000000, 6);
    });

    it('converts 1 m³ to 1000 liters', () => {
      expect(convertVolume(1, 'm³', 'l')).toBeCloseTo(1000, 6);
    });
  });

  describe('parseLengthInput Deterministic Tests', () => {
    const testCases: [string, number][] = [
      ['3,81 m', 3.81],
      ['3.81 m', 3.81],
      ['381 cm', 3.81],
      ['3810 mm', 3.81],
      ['1000 mm', 1.0],
      ['1 in', 0.0254],
      ['1 ft', 0.3048],
    ];

    for (const [input, expectedCanonical] of testCases) {
      it(`correctly parses "${input}" to ${expectedCanonical} m`, () => {
        const parsed = parseLengthInput(input);
        expect(parsed.canonicalMeters).toBeCloseTo(expectedCanonical, 4);
      });
    }

    it('flags input without unit as ambiguous and provides candidate units', () => {
      const parsed = parseLengthInput('4.5');
      expect(parsed.isAmbiguous).toBe(true);
      expect(parsed.candidateUnits).toBeDefined();
    });

    it('rejects negative physical measurement strings', () => {
      expect(() => parseLengthInput('-3.81 m')).toThrow();
    });
  });
});

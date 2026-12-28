import { LengthUnit, toCanonicalLength } from './length';

export interface ParsedMeasurement {
  readonly originalInput: string;
  readonly numericValue: number;
  readonly unit: LengthUnit;
  readonly canonicalMeters: number;
  readonly isAmbiguous: boolean;
  readonly candidateUnits?: readonly LengthUnit[];
}

export function parseLengthInput(
  rawInput: string,
  defaultUnit: LengthUnit = 'm'
): ParsedMeasurement {
  if (!rawInput || typeof rawInput !== 'string') {
    throw new Error('Input must be a non-empty string');
  }

  const trimmed = rawInput.trim();
  // Normalize comma to dot for decimal representation
  // Pattern: optional signs, digits, optional decimal, optional unit
  const match = trimmed.match(/^([-+]?\d+(?:[.,]\d+)?)\s*([a-zA-Z²³°']*)?$/);

  if (!match) {
    throw new Error(`Invalid measurement format: "${rawInput}"`);
  }

  const rawNumberStr = match[1]!.replace(',', '.');
  const parsedNumber = parseFloat(rawNumberStr);

  if (!Number.isFinite(parsedNumber)) {
    throw new Error(`Parsed value is not a finite number: "${rawInput}"`);
  }

  if (parsedNumber < 0) {
    throw new Error(`Physical length cannot be negative: ${parsedNumber}`);
  }

  const rawUnitStr = (match[2] || '').toLowerCase().trim();

  let resolvedUnit: LengthUnit;
  let isAmbiguous = false;
  let candidateUnits: LengthUnit[] | undefined;

  switch (rawUnitStr) {
    case 'm':
    case 'metro':
    case 'metros':
      resolvedUnit = 'm';
      break;
    case 'cm':
    case 'centimetro':
    case 'centimetros':
    case 'centímetro':
    case 'centímetros':
      resolvedUnit = 'cm';
      break;
    case 'mm':
    case 'milimetro':
    case 'milimetros':
    case 'milímetro':
    case 'milímetros':
      resolvedUnit = 'mm';
      break;
    case 'in':
    case 'polegada':
    case 'polegadas':
    case '"':
      resolvedUnit = 'in';
      break;
    case 'ft':
    case 'pe':
    case 'pes':
    case 'pé':
    case 'pés':
    case "'":
      resolvedUnit = 'ft';
      break;
    case '':
      // No explicit unit provided - marks as ambiguous and suggests defaultUnit
      resolvedUnit = defaultUnit;
      isAmbiguous = true;
      candidateUnits = ['m', 'cm', 'mm'];
      break;
    default:
      throw new Error(`Unrecognized measurement unit: "${rawUnitStr}"`);
  }

  const canonicalMeters = toCanonicalLength(parsedNumber, resolvedUnit);

  return {
    originalInput: rawInput,
    numericValue: parsedNumber,
    unit: resolvedUnit,
    canonicalMeters,
    isAmbiguous,
    candidateUnits,
  };
}

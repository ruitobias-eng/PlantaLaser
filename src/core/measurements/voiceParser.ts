export interface VoiceParseResult {
  readonly rawTranscript: string;
  readonly canonicalMeters: number;
  readonly confidence: number;
  readonly requiresConfirmation: boolean;
  readonly interpretedAs: string;
}

const NUMBER_MAP: Readonly<Record<string, number>> = {
  zero: 0,
  um: 1,
  uma: 1,
  dois: 2,
  duas: 2,
  tres: 3,
  três: 3,
  quatro: 4,
  cinco: 5,
  seis: 6,
  meia: 6,
  sete: 7,
  oito: 8,
  nove: 9,
  dez: 10,
  onze: 11,
  doze: 12,
  treze: 13,
  quatorze: 14,
  catorze: 14,
  quinze: 15,
  dezesseis: 16,
  dezessete: 17,
  dezoito: 18,
  dezenove: 19,
  vinte: 20,
  trinta: 30,
  quarenta: 40,
  cinquenta: 50,
  cinqüenta: 50,
  sessenta: 60,
  setenta: 70,
  oitenta: 80,
  noventa: 90,
  cem: 100,
  cento: 100,
  duzentos: 200,
  duzentas: 200,
  trezentos: 300,
  trezentas: 300,
  quatrocentos: 400,
  quatrocentas: 400,
  quinhentos: 500,
  quinhentas: 500,
  seiscentos: 600,
  seiscentas: 600,
  setecentos: 700,
  setecentas: 700,
  oitocentos: 800,
  oitocentas: 800,
  novecentos: 900,
  novecentas: 900,
};



/**
 * Parses Portuguese verbal number sequence like "trezentos e oitenta e um" or "três" into a numeric value.
 */
export function parseSpokenNumber(words: readonly string[]): number {
  let total = 0;
  let current = 0;

  for (let i = 0; i < words.length; i++) {
    const word = words[i]!;
    if (word === 'e') continue;

    if (word === 'mil') {
      current = current === 0 ? 1000 : current * 1000;
      total += current;
      current = 0;
      continue;
    }

    const val = NUMBER_MAP[word];
    if (val !== undefined) {
      current += val;
    } else {
      const parsed = parseFloat(word);
      if (!isNaN(parsed)) {
        current += parsed;
      }
    }
  }

  total += current;
  return total;
}

/**
 * Deterministic voice measurement parser.
 * Handles:
 * - "três metros e oitenta e um centímetros" -> 3.81 m
 * - "três vírgula oitenta e um metros" -> 3.81 m
 * - "trezentos e oitenta e um centímetros" -> 3.81 m
 * - "três mil oitocentos e dez milímetros" -> 3.81 m
 * - "três e oitenta e um" -> 3.81 m (with requiresConfirmation: true)
 */
export function parseVoiceMeasurement(rawTranscript: string): VoiceParseResult {
  if (!rawTranscript || typeof rawTranscript !== 'string') {
    throw new Error('Transcript must be a non-empty string');
  }

  const normalized = rawTranscript.toLowerCase().trim();

  // Pattern A: "X metros e Y centímetros"
  const metrosECmMatch = normalized.match(/^(.*?)\s+(?:metro|metros)\s+e\s+(.*?)\s+(?:centimetro|centimetros|centímetro|centímetros)$/);
  if (metrosECmMatch) {
    const mWords = metrosECmMatch[1]!.split(/\s+/);
    const cmWords = metrosECmMatch[2]!.split(/\s+/);
    const meters = parseSpokenNumber(mWords);
    const centimeters = parseSpokenNumber(cmWords);
    const total = meters + centimeters / 100;
    return {
      rawTranscript,
      canonicalMeters: Math.round(total * 10000) / 10000,
      confidence: 0.98,
      requiresConfirmation: false,
      interpretedAs: `${meters}m + ${centimeters}cm = ${total}m`,
    };
  }

  // Pattern B: "X vírgula Y metros"
  const virgulaMatch = normalized.match(/^(.*?)\s+v[ií]rgula\s+(.*?)\s+(?:metro|metros)$/);
  if (virgulaMatch) {
    const intWords = virgulaMatch[1]!.split(/\s+/);
    const decWords = virgulaMatch[2]!.split(/\s+/);
    const intPart = parseSpokenNumber(intWords);
    const decPart = parseSpokenNumber(decPartWords(decWords));
    const decDigits = decPart.toString().length;
    const total = intPart + decPart / Math.pow(10, decDigits);
    return {
      rawTranscript,
      canonicalMeters: Math.round(total * 10000) / 10000,
      confidence: 0.95,
      requiresConfirmation: false,
      interpretedAs: `${intPart}.${decPart}m`,
    };
  }

  // Pattern C: "X centímetros"
  const cmOnlyMatch = normalized.match(/^(.*?)\s+(?:centimetro|centimetros|centímetro|centímetros)$/);
  if (cmOnlyMatch) {
    const cmWords = cmOnlyMatch[1]!.split(/\s+/);
    const centimeters = parseSpokenNumber(cmWords);
    const total = centimeters / 100;
    return {
      rawTranscript,
      canonicalMeters: Math.round(total * 10000) / 10000,
      confidence: 0.98,
      requiresConfirmation: false,
      interpretedAs: `${centimeters}cm = ${total}m`,
    };
  }

  // Pattern D: "X milímetros"
  const mmOnlyMatch = normalized.match(/^(.*?)\s+(?:milimetro|milimetros|milímetro|milímetros)$/);
  if (mmOnlyMatch) {
    const mmWords = mmOnlyMatch[1]!.split(/\s+/);
    const millimeters = parseSpokenNumber(mmWords);
    const total = millimeters / 1000;
    return {
      rawTranscript,
      canonicalMeters: Math.round(total * 10000) / 10000,
      confidence: 0.98,
      requiresConfirmation: false,
      interpretedAs: `${millimeters}mm = ${total}m`,
    };
  }

  // Pattern E: "X metros"
  const mOnlyMatch = normalized.match(/^(.*?)\s+(?:metro|metros)$/);
  if (mOnlyMatch) {
    const mWords = mOnlyMatch[1]!.split(/\s+/);
    const meters = parseSpokenNumber(mWords);
    return {
      rawTranscript,
      canonicalMeters: meters,
      confidence: 0.95,
      requiresConfirmation: false,
      interpretedAs: `${meters}m`,
    };
  }

  // Pattern F: "três e oitenta e um" (ambiguous shorthand)
  const shorthandMatch = normalized.match(/^(.*?)\s+e\s+(.*)$/);
  if (shorthandMatch) {
    const intWords = shorthandMatch[1]!.split(/\s+/);
    const decWords = shorthandMatch[2]!.split(/\s+/);
    const intPart = parseSpokenNumber(intWords);
    const decPart = parseSpokenNumber(decWords);
    if (intPart > 0 && decPart > 0) {
      const decDigits = decPart < 10 ? 1 : 2;
      const total = intPart + decPart / Math.pow(10, decDigits);
      return {
        rawTranscript,
        canonicalMeters: Math.round(total * 10000) / 10000,
        confidence: 0.75,
        requiresConfirmation: true, // Crucial: requires confirmation as specified
        interpretedAs: `Shorthand parsed as ${intPart}m e ${decPart}cm (${total}m) - Confirmação obrigatória`,
      };
    }
  }

  throw new Error(`Could not parse spoken measurement from transcript: "${rawTranscript}"`);
}

function decPartWords(words: readonly string[]): readonly string[] {
  return words;
}

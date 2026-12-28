export interface CalibrationSample {
  readonly referenceMeters: number;
  readonly measuredMeters: number;
  readonly absoluteErrorMeters: number;
  readonly relativeErrorPercent: number;
  readonly timestamp: number;
}

export interface CalibrationSummary {
  readonly sampleCount: number;
  readonly meanAbsoluteErrorMeters: number;
  readonly standardDeviationMeters: number;
  readonly isCalibrationRecommended: boolean;
  readonly suggestedCorrectionFactor: number;
}

export function evaluateMeasurementQuality(samples: readonly CalibrationSample[]): CalibrationSummary {
  const n = samples.length;
  if (n === 0) {
    return {
      sampleCount: 0,
      meanAbsoluteErrorMeters: 0,
      standardDeviationMeters: 0,
      isCalibrationRecommended: false,
      suggestedCorrectionFactor: 1.0,
    };
  }

  let sumErr = 0;
  let sumRatio = 0;
  for (const s of samples) {
    sumErr += s.absoluteErrorMeters;
    sumRatio += s.referenceMeters / s.measuredMeters;
  }

  const meanErr = sumErr / n;
  const meanRatio = sumRatio / n;

  let varianceSum = 0;
  for (const s of samples) {
    varianceSum += Math.pow(s.absoluteErrorMeters - meanErr, 2);
  }
  const stdDev = Math.sqrt(varianceSum / n);

  // Calibration requires at least 3 independent samples
  const isRecommended = n >= 3 && meanErr > 0.01;

  return {
    sampleCount: n,
    meanAbsoluteErrorMeters: meanErr,
    standardDeviationMeters: stdDev,
    isCalibrationRecommended: isRecommended,
    suggestedCorrectionFactor: isRecommended ? meanRatio : 1.0,
  };
}
